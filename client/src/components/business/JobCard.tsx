import { Card, Tag, Space, Typography, Button } from 'antd';
import {
  EnvironmentOutlined,
  ClockCircleOutlined,
  SendOutlined,
} from '@ant-design/icons';
import type { Job, JobType, JobStatus } from '@/types';

const { Text, Title } = Typography;

interface JobCardProps {
  job: Job;
  companyName?: string;
  onClick?: (id: string) => void;
  showApply?: boolean;
  onApply?: () => void;
}

const jobTypeLabels: Record<JobType, string> = {
  FULL_TIME: '全职',
  PART_TIME: '兼职',
  INTERNSHIP: '实习',
};

const jobStatusLabels: Record<JobStatus, string> = {
  ACTIVE: '进行中',
  INACTIVE: '已下架',
};

const statusColorMap: Record<string, string> = {
  ACTIVE: 'green',
  INACTIVE: 'default',
};

function formatSalary(min: number, max: number): string {
  const minK = Math.round(min / 1000);
  const maxK = Math.round(max / 1000);
  return `${minK}K-${maxK}K`;
}

export default function JobCard({ job, companyName, onClick, showApply = false, onApply }: JobCardProps) {
  return (
    <Card
      hoverable
      onClick={() => onClick?.(job.id)}
      style={{ width: '100%', borderRadius: 8 }}
    >
      <Space direction="vertical" size="small" style={{ width: '100%' }}>
        <Space align="center" style={{ justifyContent: 'space-between', width: '100%' }}>
          <Space align="center">
            <Title level={5} style={{ margin: 0 }}>
              {job.title}
            </Title>
            <Tag color={statusColorMap[job.status]}>{jobStatusLabels[job.status]}</Tag>
          </Space>
          {showApply && (
            <Button type="primary" icon={<SendOutlined />} onClick={onApply}>
              投递
            </Button>
          )}
        </Space>

        {companyName && (
          <Text type="secondary">{companyName}</Text>
        )}

        <Space size="middle">
          <Space size={2}>
            <EnvironmentOutlined />
            <Text type="secondary">{job.location}</Text>
          </Space>
          {job.type && <Tag>{jobTypeLabels[job.type]}</Tag>}
          {job.salaryMin > 0 && job.salaryMax > 0 && (
            <Text strong style={{ color: '#f5222d' }}>
              {formatSalary(job.salaryMin, job.salaryMax)}
            </Text>
          )}
        </Space>

        {job.deadline && (
          <Space size={2}>
            <ClockCircleOutlined />
            <Text type="secondary">
              截止: {new Date(job.deadline).toLocaleDateString()}
            </Text>
          </Space>
        )}
      </Space>
    </Card>
  );
}
