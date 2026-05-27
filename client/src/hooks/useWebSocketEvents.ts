import { useEffect } from 'react';
import type { Socket } from 'socket.io-client';
import { notification, Modal } from 'antd';
import { useAuthStore } from '@/stores/authStore';
import { useNotificationStore } from '@/stores/notificationStore';
import type { Notification } from '@/types';

export function useSocketEvents(socket: Socket | null) {
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    if (!socket) return;

    const handleNotificationNew = (data: Notification) => {
      useNotificationStore.setState((state) => ({
        notifications: [data, ...state.notifications],
        unreadCount: state.unreadCount + 1,
      }));
      notification.info({
        message: data.title,
        description: data.content,
        placement: 'topRight',
      });
    };

    const handleCompanyDisabled = (data: { companyId: string }) => {
      if (user && user.companyId === data.companyId) {
        Modal.warning({
          title: '企业已被禁用',
          content: '您的企业已被管理员禁用，部分功能将不可用。',
          okText: '知道了',
          onOk: () => {
            window.location.href = '/hr/company-disabled';
          },
        });
      }
    };

    socket.on('notification:new', handleNotificationNew);
    socket.on('company:disabled', handleCompanyDisabled);

    return () => {
      socket.off('notification:new', handleNotificationNew);
      socket.off('company:disabled', handleCompanyDisabled);
    };
  }, [socket, user]);
}
