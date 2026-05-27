import { Timeline, Typography } from 'antd';
import type { ApplicationStatus } from '@/types';

const { Text } = Typography;

export interface TimelineItem {
  status: ApplicationStatus;
  createdAt: string;
  remark?: string;
}

interface ApplicationTimelineProps {
  items: TimelineItem[];
}

const statusLabels: Record<string, string> = {
  APPLIED: '已投递',
  VIEWED: '已查看',
  INTERVIEW_INVITED: '面试邀请',
  INTERVIEW_PASSED: '面试通过',
  OFFER_SENT: 'Offer已发送',
  OFFER_ACCEPTED: '已接受Offer',
  OFFER_DECLINED: '已拒绝Offer',
  NOT_SUITABLE: '不合适',
  WITHDRAWN: '已撤回',
};

function getStatusColor(status: ApplicationStatus): string {
  switch (status) {
    case 'OFFER_ACCEPTED':
      return 'green';
    case 'VIEWED':
    case 'INTERVIEW_INVITED':
    case 'INTERVIEW_PASSED':
    case 'OFFER_SENT':
      return 'blue';
    case 'APPLIED':
      return 'orange';
    case 'NOT_SUITABLE':
    case 'WITHDRAWN':
    case 'OFFER_DECLINED':
      return 'red';
    default:
      return 'gray';
  }
}

export default function ApplicationTimeline({ items }: ApplicationTimelineProps) {
  if (items.length === 0) {
    return <Text type="secondary">暂无状态记录</Text>;
  }

  const sorted = [...items].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  return (
    <Timeline
      items={sorted.map((item) => ({
        color: getStatusColor(item.status),
        children: (
          <div>
            <Text strong>{statusLabels[item.status] || item.status}</Text>
            <br />
            <Text type="secondary" style={{ fontSize: 12 }}>
              {new Date(item.createdAt).toLocaleString()}
            </Text>
            {item.remark && (
              <>
                <br />
                <Text style={{ fontSize: 13 }}>{item.remark}</Text>
              </>
            )}
          </div>
        ),
      }))}
    />
  );
}
