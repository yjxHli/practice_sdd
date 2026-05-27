import { useEffect, useRef, useCallback } from 'react';
import { useNotificationStore } from '@/stores/notificationStore';

export function useNotification() {
  const store = useNotificationStore();
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const poll = useCallback(() => {
    store.fetchUnreadCount();
  }, [store]);

  const startPolling = useCallback(
    (intervalMs = 30000) => {
      stopPolling();
      intervalRef.current = setInterval(poll, intervalMs);
    },
    [poll],
  );

  const stopPolling = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    store.fetchUnreadCount();
    return () => {
      stopPolling();
    };
  }, []);

  return {
    notifications: store.notifications,
    unreadCount: store.unreadCount,
    total: store.total,
    loading: store.loading,
    fetchList: store.fetchList,
    fetchUnreadCount: store.fetchUnreadCount,
    markAsRead: store.markAsRead,
    markAllAsRead: store.markAllAsRead,
    startPolling,
    stopPolling,
  };
}
