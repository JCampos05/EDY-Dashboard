const production = false; // Cambia esto a true para usar la URL de producción

export const environment = {
    production: production,
    healthUrl: 'http://localhost:3000/health',
    deviceId: 'edy-dashboard',
    apiUrl: production
        ? 'http://TU_IP_ZEROTIER:3000/api/v1' // URL de producción
        : 'http://localhost:3000/api/v1'   // URL de desarrollo
};