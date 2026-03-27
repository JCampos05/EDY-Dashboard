import { Injectable } from '@angular/core';

export interface SlashCommand {
    trigger: string;       // lo que escribe el usuario: /pendientes
    label: string;         // nombre legible
    description: string;   // descripción en el menú
    text: string;          // texto real que se envía a la API (puede ser template)
    category: 'tareas' | 'info' | 'proyectos' | 'sistema';
    icon: string;          // nombre de ícono Phosphor
    isTemplate?: boolean;  // si true, el cursor se coloca al final para completar
}

@Injectable({ providedIn: 'root' })
export class CommandService {
    readonly commands: SlashCommand[] = [
        // Tareas
        {
            trigger: '/pendientes',
            label: 'Ver pendientes',
            description: 'Lista tus tareas pendientes de hoy',
            text: '¿qué tengo pendiente hoy?',
            category: 'tareas',
            icon: 'ListChecks',
        },
        {
            trigger: '/tarea',
            label: 'Nueva tarea',
            description: 'Agrega una nueva tarea',
            text: 'agrega tarea: ',
            category: 'tareas',
            icon: 'PlusCircle',
            isTemplate: true,
        },
        {
            trigger: '/recordatorio',
            label: 'Recordatorio',
            description: 'Crea un recordatorio con fecha',
            text: 'recuérdame ',
            category: 'tareas',
            icon: 'Bell',
            isTemplate: true,
        },
        {
            trigger: '/completadas',
            label: 'Completadas',
            description: 'Ver tareas completadas hoy',
            text: '¿qué tareas completé hoy?',
            category: 'tareas',
            icon: 'CheckCircle',
        },
        // Info
        {
            trigger: '/clima',
            label: 'Clima',
            description: 'Clima actual en Los Mochis',
            text: '¿cómo está el clima en Los Mochis?',
            category: 'info',
            icon: 'CloudSun',
        },
        {
            trigger: '/hora',
            label: 'Fecha y hora',
            description: 'Fecha y hora actual',
            text: '¿qué día y hora es?',
            category: 'info',
            icon: 'Clock',
        },
        // Proyectos
        {
            trigger: '/proyecto',
            label: 'Abrir proyecto',
            description: 'Carga el contexto de un proyecto',
            text: 'abre el proyecto ',
            category: 'proyectos',
            icon: 'FolderOpen',
            isTemplate: true,
        },
        {
            trigger: '/contexto',
            label: 'Ver contexto',
            description: 'Muestra el contexto cargado',
            text: '¿cuál es el contexto del proyecto activo?',
            category: 'proyectos',
            icon: 'FileText',
        },
        {
            trigger: '/crear',
            label: 'Crear proyecto',
            description: 'Scaffolding de nuevo proyecto',
            text: 'crea proyecto ',
            category: 'proyectos',
            icon: 'GitBranch',
            isTemplate: true,
        },
        // Sistema
        {
            trigger: '/sesion',
            label: 'Nueva sesión',
            description: 'Reinicia la conversación',
            text: '__NEW_SESSION__',
            category: 'sistema',
            icon: 'ArrowCounterClockwise',
        },
        {
            trigger: '/estado',
            label: 'Estado del sistema',
            description: 'Revisa Ollama y base de datos',
            text: '__HEALTH_CHECK__',
            category: 'sistema',
            icon: 'Heartbeat',
        },
    ];

    search(query: string): SlashCommand[] {
        const q = query.toLowerCase().replace('/', '');
        if (!q) return this.commands;
        return this.commands.filter(
            (c) =>
                c.trigger.includes(q) ||
                c.label.toLowerCase().includes(q) ||
                c.description.toLowerCase().includes(q)
        );
    }

    findByTrigger(trigger: string): SlashCommand | undefined {
        return this.commands.find((c) => c.trigger === trigger);
    }

    getByCategory(cat: SlashCommand['category']): SlashCommand[] {
        return this.commands.filter((c) => c.category === cat);
    }
}