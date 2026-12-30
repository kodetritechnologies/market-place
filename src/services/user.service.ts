import { apiRequest } from '@/lib/api';

export const userService = {
  getFavorites: () => apiRequest<{ items: any[] }>('/favorites'),
  toggleFavorite: (vendorId: string) => apiRequest<{ saved: boolean }>(`/favorites/${vendorId}`, { method: 'POST' }),
  listNotifications: () => apiRequest<{ items: any[]; unread_count: number }>('/notifications'),
  markAllNotificationsRead: () => apiRequest('/notifications/read-all', { method: 'PATCH' }),
  listConversations: () => apiRequest<{ items: any[] }>('/conversations'),
  createConversation: (body: any) => apiRequest('/conversations', { method: 'POST', body }),
  getMessages: (convId: string) => apiRequest<{ conversation: any; messages: any[] }>(`/conversations/${convId}/messages`),
  sendMessage: (convId: string, content: string) =>
    apiRequest(`/conversations/${convId}/messages`, { method: 'POST', body: { content, message_type: 'text' } }),
  createSupportTicket: (body: { name?: string; email?: string; subject: string; category: string; description: string }) =>
    apiRequest('/support-tickets', { method: 'POST', body }),
};
