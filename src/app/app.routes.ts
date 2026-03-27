import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: '',
        loadComponent: () =>
            import('./views/main-view/main-view').then(m => m.MainLayoutComponent),
        children: [
            {
                path: '',
                loadComponent: () =>
                    import('./views/chat/chat').then(m => m.ChatComponent),
            },
            // { path: 'tasks',   loadComponent: () => import('./views/tasks/tasks').then(m => m.TasksComponent) },
            // { path: 'monitor', loadComponent: () => import('./views/monitor/monitor').then(m => m.MonitorComponent) },
        ],
    },
    { path: '**', redirectTo: '' },
];