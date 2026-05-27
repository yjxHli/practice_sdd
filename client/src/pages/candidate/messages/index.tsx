import { useCallback, useEffect, useState } from 'react';
import { List, Tag, Button, Badge, Pagination } from 'antd';
import { message } from '@/utils/message';
import {
  BellOutlined,
  EyeOutlined,
  MailOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  GiftOutlined,
  TeamOutlined,
  UserSwitchOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import type { Notification } from '@/types';
import { NotificationType } from '@/types';
import { notificationsApi } from '@/services/notifications';
import Loading from '@/components/common/Loading';
import Empty from '@/components/common/Empty';

const typeIcons: Record<string, React.ReactNode> = {
  [NotificationType.APPLICATION_SUBMITTED]: <MailOutlined />,
  [NotificationType.RESUME_VIEWED]: <EyeOutlined />,
  [NotificationType.INTERVIEW_INVITED]: <CalendarOutlined />,
  [NotificationType.INTERVIEW_RESPONDED]: <CheckCircleOutlined />,
  [NotificationType.APPROVAL_RESULT]: <TeamOutlined />,
  [NotificationType.MARKED_NOT_SUITABLE]: <CloseCircleOutlined />,
  [NotificationType.OFFER_SENT]: <GiftOutlined />,
  [NotificationType.OFFER_RESPONDED]: <UserSwitchOutlined />,
  [NotificationType.COMPANY_DISABLED]: <ExclamationCircleOutlined />,
};

function groupByDate(
  items: Notification[],
): Record<string, Notification[]> {
  const groups: Record<string, Notification[]> = {};
  items.forEach((item) => {
    const key = dayjs(item.createdAt).format('YYYY-MM-DD');
    if (!groups[key]) groups[key] = [];
    groups[key].push(item);
  });
  return groups;
}

export default function MessagesPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [unreadCount, setUnreadCount] = useState(0);
  const pageSize = 10;

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await notificationsApi.getList({ page, pageSize });
      setNotifications(res.data.items);
      setTotal(res.data.total);
    } catch {
      message.error('加载消息列表失败');
    } finally {
      setLoading(false);
    }
  }, [page]);

  const fetchUnreadCount = useCallback(async () => {
    try {
      const res = await notificationsApi.getUnreadCount();
      setUnreadCount(res.data.count);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
    fetchUnreadCount();
  }, [fetchNotifications, fetchUnreadCount]);

  useEffect(() => {
    document.title = unreadCount > 0 ? `(${unreadCount}) 消息` : '消息';
  }, [unreadCount]);

  const handleMarkRead = async (id: string) => {
    try {
      await notificationsApi.markRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch {
      message.error('标记已读失败');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationsApi.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
      message.success('已全部标记为已读');
    } catch {
      message.error('操作失败');
    }
  };

  const grouped = groupByDate(notifications);

  return (
    <div style={{ padding: 24 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 16,
        }}
      >
        <h2 style={{ margin: 0, fontSize: 18 }}>
          <BellOutlined style={{ marginRight: 8 }} />
          消息中心
          {unreadCount > 0 && (
            <Badge
              count={unreadCount}
              style={{ marginLeft: 8 }}
              overflowCount={99}
            />
          )}
        </h2>
        <Button onClick={handleMarkAllRead} disabled={unreadCount === 0}>
          全部已读
        </Button>
      </div>

      {loading ? (
        <Loading />
      ) : notifications.length === 0 ? (
        <Empty description="暂无消息" />
      ) : (
        <>
          {Object.entries(grouped).map(([date, items]) => (
            <div key={date} style={{ marginBottom: 24 }}>
              <div
                style={{
                  fontSize: 13,
                  color: '#999',
                  marginBottom: 8,
                  paddingLeft: 4,
                }}
              >
                {date}
              </div>
              <List
                dataSource={items}
                renderItem={(item) => (
                  <List.Item
                    key={item.id}
                    style={{
                      cursor: item.isRead ? 'default' : 'pointer',
                      background: item.isRead ? '#fff' : '#f0f7ff',
                      padding: '12px 16px',
                      borderRadius: 8,
                      marginBottom: 4,
                    }}
                    onClick={() => {
                      if (!item.isRead) handleMarkRead(item.id);
                    }}
                  >
                    <List.Item.Meta
                      avatar={
                        <span style={{ fontSize: 20, color: '#3b82f6' }}>
                          {typeIcons[item.type] || <BellOutlined />}
                        </span>
                      }
                      title={
                        <span style={{ fontWeight: item.isRead ? 400 : 700 }}>
                          {item.title}
                        </span>
                      }
                      description={
                        <div>
                          <div style={{ marginBottom: 4 }}>{item.content}</div>
                          <div style={{ fontSize: 12, color: '#999' }}>
                            {dayjs(item.createdAt).format('HH:mm')}
                          </div>
                        </div>
                      }
                    />
                    {!item.isRead && (
                      <Tag color="blue" style={{ marginLeft: 8 }}>
                        未读
                      </Tag>
                    )}
                  </List.Item>
                )}
              />
            </div>
          ))}
          <div style={{ textAlign: 'center', marginTop: 16 }}>
            <Pagination
              current={page}
              pageSize={pageSize}
              total={total}
              onChange={(p) => setPage(p)}
              showTotal={(t) => `共 ${t} 条`}
            />
          </div>
        </>
      )}
    </div>
  );
}
