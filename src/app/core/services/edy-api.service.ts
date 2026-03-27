import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environment/environment';
import { Task } from '../models/task';
import { Session, Project, SystemHealth } from '../models/session';

@Injectable({ providedIn: 'root' })
export class EdyApiService {
    private base = environment.apiUrl;

    constructor(private http: HttpClient) { }

    // ── Health ─────────────────────────────────────────────
    health(): Observable<SystemHealth> {
        return this.http.get<SystemHealth>(environment.healthUrl);
    }

    // ── Sessions ───────────────────────────────────────────
    getSessions(deviceId: string): Observable<Session[]> {
        return this.http.get<Session[]>(`${this.base}/sessions/${deviceId}`);
    }

    deleteSession(sessionId: string): Observable<void> {
        return this.http.delete<void>(`${this.base}/sessions/${sessionId}`);
    }

    // ── Tasks ──────────────────────────────────────────────
    getTasks(filters?: { status?: string; project?: string }): Observable<Task[]> {
        let params = new HttpParams();
        if (filters?.status) params = params.set('status', filters.status);
        if (filters?.project) params = params.set('project', filters.project);
        return this.http.get<Task[]>(`${this.base}/tasks`, { params });
    }

    updateTask(id: string, patch: Partial<Task>): Observable<Task> {
        return this.http.patch<Task>(`${this.base}/tasks/${id}`, patch);
    }

    // ── Projects ───────────────────────────────────────────
    getProjects(): Observable<Project[]> {
        return this.http.get<Project[]>(`${this.base}/projects`);
    }

    getProjectContext(slug: string): Observable<{ content: string }> {
        return this.http.get<{ content: string }>(`${this.base}/projects/${slug}/context`);
    }

    reloadProjectContext(slug: string): Observable<void> {
        return this.http.post<void>(`${this.base}/projects/${slug}/reload`, {});
    }
}