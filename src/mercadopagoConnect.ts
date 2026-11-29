import { api } from './api';

/**
 * Sends the owner to Mercado Pago's own login page. They sign in with their usual email
 * and password there, tap "Autorizar", and come back here already connected.
 */
export async function startMercadoPagoConnection(): Promise<void> {
  const { authUrl } = await api<{ authUrl: string }>('/api/auth/mercadopago/start', { method: 'POST', body: {} });
  if (window.self !== window.top) {
    // Inside a preview iframe Mercado Pago's page can't load: use a new tab.
    window.open(authUrl, '_blank', 'noopener');
  } else {
    window.location.href = authUrl;
  }
}
