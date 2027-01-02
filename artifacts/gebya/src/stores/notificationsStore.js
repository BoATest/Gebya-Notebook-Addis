import { create } from 'zustand';
import { notificationsApi } from '../api/notifications';
import { isSessionActive } from '../utils/syncEngine';
import { fireToast } from '../components/Toast';

export const useNotificationsStore = create((set, get) => ({
  notifications: [],
  unreadCount: 0,
  total: 0,
  loading: false,
  loadingMore: false,
  fetched: false,
  lastFetchedAt: 0,

  fetchNotifications: async () => {
    if (get().loading) return;
    set({ loading: true });
    try {
      if (!isSessionActive()) { set({ loading: false }); return; }
      const data = await notificationsApi.list({ limit: 50, offset: 0 });
      set({ notifications: data.notifications || [], total: data.total || 0, fetched: true, lastFetchedAt: Date.now() });
    } catch (err) {
      console.error('[notifications] fetch failed:', err);
      fireToast('Could not load notifications', 3000);
    } finally {
      set({ loading: false });
    }
  },

  fetchMore: async () => {
    const { notifications, total, loadingMore } = get();
    if (loadingMore || notifications.length >= total) return;
    set({ loadingMore: true });
    try {
      if (!isSessionActive()) { set({ loadingMore: false }); return; }
      const data = await notificationsApi.list({ limit: 50, offset: notifications.length });
      set({ notifications: [...notifications, ...(data.notifications || [])] });
    } catch (err) {
      console.error('[notifications] fetchMore failed:', err);
      fireToast('Could not load more notifications', 3000);
    } finally {
      set({ loadingMore: false });
    }
  },

  fetchUnreadCount: async () => {
    try {
      if (!isSessionActive()) return;
      const data = await notificationsApi.unreadCount();
      set({ unreadCount: data.count || 0, lastFetchedAt: Date.now() });
    } catch (err) {
      console.error('[notifications] unreadCount failed:', err);
    }
  },

  markAsRead: async (id) => {
    try {
      if (!isSessionActive()) return;
      await notificationsApi.markRead(id);
      set((state) => ({
        notifications: state.notifications.map((n) =>
          n.id === id ? { ...n, read: true } : n
        ),
        unreadCount: Math.max(0, state.unreadCount - 1),
      }));
    } catch (err) {
      console.error('[notifications] markRead failed:', err);
      fireToast('Could not mark as read', 3000);
    }
  },

  markAllAsRead: async () => {
    try {
      if (!isSessionActive()) return;
      await notificationsApi.markAllRead();
      set((state) => ({
        notifications: state.notifications.map((n) => ({ ...n, read: true })),
        unreadCount: 0,
      }));
    } catch (err) {
      console.error('[notifications] markAllRead failed:', err);
      fireToast('Could not mark all as read', 3000);
    }
  },
}));
