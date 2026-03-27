export interface Session {
    id: string;
    deviceId: string;
    projectSlug?: string;
    createdAt: string;
    updatedAt: string;
    messageCount?: number;
}

export interface Project {
    id: string;
    slug: string;
    name: string;
    path?: string;
    description?: string;
    stack?: string;
}

export interface SystemHealth {
    status: 'ok' | 'degraded' | 'error';
    service: string;
    timestamp: string;
    ollama?: { status: string; model?: string };
    db?: { status: string };
}