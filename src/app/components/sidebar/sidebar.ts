import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { EdyApiService } from '../../core/services/edy-api.service';
import { ChatStoreService } from '../../core/services/chat-store.service';
import { SystemHealth, Project } from '../../core/models/session';

export type SidePanel = 'sessions' | 'projects' | 'system' | null;

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarComponent implements OnInit {
  private readonly api = inject(EdyApiService);
  private readonly destroyRef = inject(DestroyRef);
  readonly store = inject(ChatStoreService);

  readonly activePanel = signal<SidePanel>(null);
  readonly health = signal<SystemHealth | null>(null);
  readonly projects = signal<Project[]>([]);
  readonly healthLoading = signal(false);

  ngOnInit(): void {
    this.loadHealth();
  }

  togglePanel(panel: SidePanel): void {
    this.activePanel.update(p => p === panel ? null : panel);
    if (panel === 'system') this.loadHealth();
    if (panel === 'projects') this.loadProjects();
  }

  loadHealth(): void {
    this.healthLoading.set(true);
    this.api.health()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: h => {
          this.health.set(h);
          this.healthLoading.set(false);
        },
        error: () => {
          this.health.set({
            status: 'error',
            service: 'edy-api',
            timestamp: new Date().toISOString(),
          });
          this.healthLoading.set(false);
        },
      });
  }

  loadProjects(): void {
    this.api.getProjects()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({ next: p => this.projects.set(p) });
  }

  openProject(slug: string): void {
    this.store.activeProject.set(slug);
    this.activePanel.set(null);
  }

  get statusColor(): string {
    const s = this.health()?.status;
    if (s === 'ok') return 'status-ok';
    if (s === 'degraded') return 'status-warn';
    return 'status-err';
  }

  sessionShort(): string {
    const id = this.store.sessionId();
    return id ? `${id.slice(0, 8)}...` : '';
  }
}