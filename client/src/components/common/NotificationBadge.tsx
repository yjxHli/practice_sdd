import { Badge } from 'antd';
import { BellOutlined } from '@ant-design/icons';
import { useNotificationStore } from '@/stores/notificationStore';

interface NotificationBadgeProps {
  onClick?: () => void;
}

export default function NotificationBadge({ onClick }: NotificationBadgeProps) {
  const unreadCount = useNotificationStore((state) => state.unreadCount);

  return (
    <span
      onClick={onClick}
      style={{ cursor: 'pointer', fontSize: 18, padding: '0 4px' }}
    >
      <Badge count={unreadCount} size="small" offset={[2, -2]}>
        <BellOutlined />
      </Badge>
    </span>
  );
}
