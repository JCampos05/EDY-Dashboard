export type MessageRole = 'user' | 'assistant' | 'system';

export type SseEventType = 'token' | 'intent' | 'action' | 'done' | 'error';

export interface SseEvent {
    type: SseEventType;
    content?: string;
    sessionId?: string;
}

export interface IntentResult {
    type: string;
    confidence: number;
    params?: Record<string, unknown>;
}

export interface Message {
    id: string;
    role: MessageRole;
    content: string;
    timestamp: Date;
    intent?: IntentResult;
    action?: string;
    isStreaming?: boolean;
}