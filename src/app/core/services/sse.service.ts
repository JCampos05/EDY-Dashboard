import { Injectable, NgZone } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../environment/environment';
import { SseEvent } from '../models/message';

export interface StreamParams {
    text: string;
    deviceId?: string;
    sessionId?: string;
    projectSlug?: string;
}

@Injectable({ providedIn: 'root' })
export class SseService {
    constructor(private zone: NgZone) { }

    stream(params: StreamParams): Observable<SseEvent> {
        return new Observable((observer) => {
            const url = new URL(`${environment.apiUrl}/stream`);
            url.searchParams.set('text', params.text);
            url.searchParams.set('deviceId', params.deviceId ?? environment.deviceId);
            if (params.sessionId) url.searchParams.set('sessionId', params.sessionId);
            if (params.projectSlug) url.searchParams.set('projectSlug', params.projectSlug);

            const es = new EventSource(url.toString());

            es.onmessage = ({ data }) => {
                this.zone.run(() => {
                    try {
                        const event: SseEvent = JSON.parse(data);
                        observer.next(event);
                        if (event.type === 'done' || event.type === 'error') {
                            es.close();
                            observer.complete();
                        }
                    } catch {
                        // ignorar frames malformados
                    }
                });
            };

            es.onerror = () => {
                this.zone.run(() => {
                    observer.error('SSE connection failed');
                });
                es.close();
            };

            return () => es.close();
        });
    }
}