import { Injectable, signal, computed } from '@angular/core';
import { Message, SseEvent } from '../models/message';

function uuid(): string {
    return crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2);
}

@Injectable({ providedIn: 'root' })
export class ChatStoreService {
    // ── Signals ────────────────────────────────────────────
    readonly messages = signal<Message[]>([]);
    readonly sessionId = signal<string | undefined>(undefined);
    readonly isStreaming = signal(false);
    readonly streamingContent = signal('');
    readonly activeProject = signal<string | undefined>(undefined);

    readonly lastMessage = computed(() => {
        const msgs = this.messages();
        return msgs[msgs.length - 1];
    });

    // ── Acciones ───────────────────────────────────────────
    addUserMessage(text: string): void {
        this.messages.update((msgs) => [
            ...msgs,
            {
                id: uuid(),
                role: 'user',
                content: text,
                timestamp: new Date(),
            },
        ]);
    }

    startStreaming(): void {
        this.isStreaming.set(true);
        this.streamingContent.set('');
        // Placeholder de mensaje asistente en streaming
        this.messages.update((msgs) => [
            ...msgs,
            {
                id: '__streaming__',
                role: 'assistant',
                content: '',
                timestamp: new Date(),
                isStreaming: true,
            },
        ]);
    }

    appendToken(token: string): void {
        this.streamingContent.update((t) => t + token);
        // Actualizar placeholder en tiempo real
        this.messages.update((msgs) =>
            msgs.map((m) =>
                m.id === '__streaming__' ? { ...m, content: this.streamingContent() } : m
            )
        );
    }

    finalizeStreaming(event: SseEvent): void {
        const finalContent = this.streamingContent();
        this.messages.update((msgs) =>
            msgs.map((m) =>
                m.id === '__streaming__'
                    ? {
                        ...m,
                        id: uuid(),
                        content: finalContent,
                        isStreaming: false,
                    }
                    : m
            )
        );
        if (event.sessionId) this.sessionId.set(event.sessionId);
        this.isStreaming.set(false);
        this.streamingContent.set('');
    }

    appendActionToLastAssistant(action: string): void {
        this.messages.update((msgs) =>
            msgs.map((m) =>
                m.id === '__streaming__' ? { ...m, action } : m
            )
        );
    }

    addSystemMessage(content: string): void {
        this.messages.update((msgs) => [
            ...msgs,
            {
                id: uuid(),
                role: 'system',
                content,
                timestamp: new Date(),
            },
        ]);
    }

    errorStreaming(msg: string): void {
        this.messages.update((msgs) =>
            msgs.map((m) =>
                m.id === '__streaming__'
                    ? { ...m, id: uuid(), content: `⚠ ${msg}`, isStreaming: false }
                    : m
            )
        );
        this.isStreaming.set(false);
    }

    clearSession(): void {
        this.messages.set([]);
        this.sessionId.set(undefined);
        this.streamingContent.set('');
        this.isStreaming.set(false);
    }
}