import {
  Component, OnInit, OnDestroy, ViewChild, ElementRef,
  AfterViewChecked, inject, signal, effect
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';

import { SseService } from '../../core/services/sse.service';
import { ChatStoreService } from '../../core/services/chat-store.service';
import { CommandService, SlashCommand } from '../../core/services/command.service';
import { EdyApiService } from '../../core/services/edy-api.service';
import { environment } from '../../core/environment/environment';
import { LinebreaksPipe } from '../../utils/linebreaks.pipe';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule, LinebreaksPipe],
  templateUrl: './chat.html',
  styleUrl: './chat.css',
})
export class ChatComponent implements OnInit, OnDestroy, AfterViewChecked {
  private sse = inject(SseService);
  private api = inject(EdyApiService);
  store = inject(ChatStoreService);
  private commandSvc = inject(CommandService);

  @ViewChild('messagesContainer') private messagesEl!: ElementRef<HTMLDivElement>;
  @ViewChild('inputEl') private inputEl!: ElementRef<HTMLInputElement>;

  inputText = signal('');
  showSlashMenu = signal(false);
  slashResults = signal<SlashCommand[]>([]);
  slashMenuIndex = signal(0);
  private shouldScrollBottom = false;
  private streamSub?: Subscription;

  // Exponer mensajes del store al template
  get messages() { return this.store.messages(); }
  get isStreaming() { return this.store.isStreaming(); }

  constructor() {
    // Scroll automático cuando llegan tokens
    effect(() => {
      this.store.streamingContent(); // dependencia reactiva
      this.shouldScrollBottom = true;
    });
  }

  ngOnInit(): void {
    this.store.addSystemMessage('Sistema iniciado. Escribe "/" para ver comandos disponibles.');
  }

  ngAfterViewChecked(): void {
    if (this.shouldScrollBottom) {
      this.scrollBottom();
      this.shouldScrollBottom = false;
    }
  }

  ngOnDestroy(): void {
    this.streamSub?.unsubscribe();
  }

  // ── Input handler ──────────────────────────────────────
  onInput(event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    this.inputText.set(val);

    if (val.startsWith('/')) {
      const results = this.commandSvc.search(val);
      this.slashResults.set(results);
      this.showSlashMenu.set(results.length > 0);
      this.slashMenuIndex.set(0);
    } else {
      this.showSlashMenu.set(false);
    }
  }

  onKeydown(event: KeyboardEvent): void {
    if (this.showSlashMenu()) {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        this.slashMenuIndex.update((i) =>
          Math.min(i + 1, this.slashResults().length - 1)
        );
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        this.slashMenuIndex.update((i) => Math.max(i - 1, 0));
      } else if (event.key === 'Enter' || event.key === 'Tab') {
        event.preventDefault();
        this.selectSlashCommand(this.slashResults()[this.slashMenuIndex()]);
      } else if (event.key === 'Escape') {
        this.showSlashMenu.set(false);
      }
      return;
    }

    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.send();
    }
  }

  selectSlashCommand(cmd: SlashCommand): void {
    this.showSlashMenu.set(false);
    if (cmd.text === '__NEW_SESSION__') {
      this.newSession(); return;
    }
    if (cmd.text === '__HEALTH_CHECK__') {
      this.healthCheck(); return;
    }
    this.inputText.set(cmd.text);
    if (!cmd.isTemplate) {
      this.send(cmd.text);
      this.inputText.set('');
    } else {
      setTimeout(() => this.inputEl?.nativeElement.focus(), 50);
    }
  }

  // ── Envío de mensajes ──────────────────────────────────
  send(override?: string): void {
    const text = override ?? this.inputText().trim();
    if (!text || this.isStreaming) return;
    this.inputText.set('');
    this.shouldScrollBottom = true;

    this.store.addUserMessage(text);
    this.store.startStreaming();

    this.streamSub?.unsubscribe();
    this.streamSub = this.sse.stream({
      text,
      sessionId: this.store.sessionId(),
      projectSlug: this.store.activeProject(),
    }).subscribe({
      next: (ev) => {
        if (ev.type === 'token') {
          this.store.appendToken(ev.content ?? '');
          this.shouldScrollBottom = true;
        } else if (ev.type === 'action') {
          this.store.appendActionToLastAssistant(ev.content ?? '');
        } else if (ev.type === 'done') {
          this.store.finalizeStreaming(ev);
        } else if (ev.type === 'error') {
          this.store.errorStreaming(ev.content ?? 'Error desconocido');
        }
      },
      error: () => this.store.errorStreaming('No se pudo conectar con Edy API'),
    });
  }

  // ── Acciones del sistema ───────────────────────────────
  newSession(): void {
    this.streamSub?.unsubscribe();
    if (this.store.sessionId()) {
      this.api.deleteSession(this.store.sessionId()!).subscribe();
    }
    this.store.clearSession();
    this.store.addSystemMessage('Nueva sesión iniciada.');
  }

  healthCheck(): void {
    this.store.addSystemMessage('Verificando estado del sistema...');
    this.api.health().subscribe({
      next: (h) => {
        const ollamaStatus = h.ollama?.status ?? 'desconocido';
        const dbStatus = h.db?.status ?? 'desconocido';
        this.store.addSystemMessage(
          `Sistema: ${h.status.toUpperCase()} | Ollama: ${ollamaStatus} | DB: ${dbStatus}`
        );
      },
      error: () => this.store.addSystemMessage('⚠ No se pudo conectar con el servidor'),
    });
  }

  // ── Helpers ────────────────────────────────────────────
  private scrollBottom(): void {
    try {
      const el = this.messagesEl?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
    } catch { }
  }

  trackById(_: number, msg: { id: string }) {
    return msg.id;
  }

  categoryColor(cat: string): string {
    const map: Record<string, string> = {
      tareas: 'cat-tareas',
      info: 'cat-info',
      proyectos: 'cat-proyectos',
      sistema: 'cat-sistema',
    };
    return map[cat] ?? 'cat-info';
  }
}