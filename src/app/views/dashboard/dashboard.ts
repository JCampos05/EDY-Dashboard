import { Component, signal, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { EdyApiService } from '../../core/services/edy-api.service';
import { ChatStoreService } from '../../core/services/chat-store.service';
import { SystemHealth, Project } from '../../core/models/session';

type SidePanel = 'sessions' | 'projects' | 'system' | null;

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterOutlet],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class DashboardComponent implements OnInit {
  private api = inject(EdyApiService);
  store = inject(ChatStoreService);

  activePanel = signal<SidePanel>(null);
  health = signal<SystemHealth | null>(null);
  projects = signal<Project[]>([]);
  healthLoading = signal(false);

  ngOnInit(): void {
    this.loadHealth();
  }

  togglePanel(panel: SidePanel): void {
    this.activePanel.update((p) => (p === panel ? null : panel));
    if (panel === 'system') this.loadHealth();
    if (panel === 'projects') this.loadProjects();
  }

  loadHealth(): void {
    this.healthLoading.set(true);
    this.api.health().subscribe({
      next: (h) => { this.health.set(h); this.healthLoading.set(false); },
      error: () => {
        this.health.set({ status: 'error', service: 'edy-api', timestamp: new Date().toISOString() });
        this.healthLoading.set(false);
      },
    });
  }

  loadProjects(): void {
    this.api.getProjects().subscribe({ next: (p) => this.projects.set(p) });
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

  // Métodos helper — evitan operadores nullish ?? en template (NG8102)
  projectName(proj: Project): string {
    return proj.name ? proj.name : proj.slug;
  }

  getOllamaStatus(): string {
    const h = this.health();
    if (!h || !h.ollama) return '—';
    return h.ollama.status;
  }

  getDbStatus(): string {
    const h = this.health();
    if (!h || !h.db) return '—';
    return h.db.status;
  }

  getOllamaModel(): string {
    const h = this.health();
    if (!h || !h.ollama || !h.ollama.model) return 'edy-assistant';
    return h.ollama.model;
  }

  getHealthStatus(): string {
    const h = this.health();
    return h ? h.status : 'error';
  }

  getOllamaClass(): string {
    const h = this.health();
    if (!h || !h.ollama) return 'hv-error';
    const s = h.ollama.status;
    return s === 'connected' || s === 'ok' ? 'hv-ok' : 'hv-error';
  }

  getDbClass(): string {
    const h = this.health();
    if (!h || !h.db) return 'hv-error';
    const s = h.db.status;
    return s === 'connected' || s === 'ok' ? 'hv-ok' : 'hv-error';
  }

  getSessionShort(): string {
    const id = this.store.sessionId();
    return id ? id.slice(0, 8) + '...' : '';
  }
}