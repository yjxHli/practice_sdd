import { Card, Tag, Progress, Button, Space, Typography, Popconfirm } from 'antd';
import { StarOutlined, DeleteOutlined } from '@ant-design/icons';
import type { Resume } from '@/types';

const { Text } = Typography;

interface ResumeCardProps {
  resume: Resume;
  onSetDefault?: (id: string) => void;
  onDelete?: (id: string) => void;
  onClick?: (id: string) => void;
}

export default function ResumeCard({ resume, onSetDefault, onDelete, onClick }: ResumeCardProps) {
  const name = resume.basicInfo?.name || resume.name;

  return (
    <Card
      hoverable
      onClick={() => onClick?.(resume.id)}
      style={{ width: '100%' }}
    >
      <Space direction="vertical" size="small" style={{ width: '100%' }}>
        <Space align="center">
          <Text strong>{name}</Text>
          {resume.isDefault && <Tag color="blue">默认</Tag>}
          <div style={{ flex: 1 }} />
          <Text type="secondary" style={{ fontSize: 12 }}>
            {resume.createdAt ? new Date(resume.createdAt).toLocaleDateString() : ''}
          </Text>
        </Space>

        <div>
          <Text type="secondary">完整度</Text>
          <Progress
            percent={Math.round(resume.completeness * 100)}
            size="small"
            status={resume.completeness >= 1 ? 'success' : 'active'}
          />
        </div>

        <Space>
          {!resume.isDefault && onSetDefault && (
            <Button
              size="small"
              icon={<StarOutlined />}
              onClick={(e) => {
                e.stopPropagation();
                onSetDefault(resume.id);
              }}
            >
              设为默认
            </Button>
          )}
          {onDelete && (
            <Popconfirm
              title="确定删除该简历？"
              onConfirm={(e) => {
                e?.stopPropagation();
                onDelete(resume.id);
              }}
              onCancel={(e) => e?.stopPropagation()}
            >
              <Button
                size="small"
                danger
                icon={<DeleteOutlined />}
                onClick={(e) => e.stopPropagation()}
              >
                删除
              </Button>
            </Popconfirm>
          )}
        </Space>
      </Space>
    </Card>
  );
}
