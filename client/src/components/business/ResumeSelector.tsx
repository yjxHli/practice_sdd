import { useState, useEffect } from 'react';
import { Modal, Radio, Space, Typography, Spin, Empty, Button } from 'antd';
import { FileTextOutlined, PlusOutlined } from '@ant-design/icons';
import { resumesApi } from '@/services/resumes';
import { useNavigate } from 'react-router-dom';
import type { Resume } from '@/types';

const { Text } = Typography;

interface ResumeSelectorProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (resumeId: string) => void;
}

export default function ResumeSelector({ visible, onClose, onSelect }: ResumeSelectorProps) {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (visible) {
      setLoading(true);
      resumesApi
        .getList()
        .then((res) => setResumes(res.data))
        .catch(() => setResumes([]))
        .finally(() => setLoading(false));
    }
  }, [visible]);

  const handleOk = () => {
    if (selectedId) {
      onSelect(selectedId);
    }
  };

  const handleCreateResume = () => {
    onClose();
    navigate('/resumes/create');
  };

  return (
    <Modal
      title="选择简历"
      open={visible}
      onCancel={onClose}
      onOk={handleOk}
      okText="确认投递"
      cancelText="取消"
      confirmLoading={false}
      okButtonProps={{ disabled: !selectedId }}
      destroyOnClose
    >
      {loading ? (
        <div style={{ textAlign: 'center', padding: 48 }}>
          <Spin />
        </div>
      ) : resumes.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 24 }}>
          <Empty description="暂无简历">
            <Button type="primary" icon={<PlusOutlined />} onClick={handleCreateResume}>
              创建简历
            </Button>
          </Empty>
        </div>
      ) : (
        <Radio.Group
          style={{ width: '100%' }}
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
        >
          <Space direction="vertical" style={{ width: '100%' }}>
            {resumes.map((resume) => (
              <Radio
                key={resume.id}
                value={resume.id}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  border: '1px solid #f0f0f0',
                  borderRadius: 8,
                  margin: 0,
                }}
              >
                <Space>
                  <FileTextOutlined style={{ color: '#3b82f6' }} />
                  <Text strong>{resume.name}</Text>
                  {resume.isDefault && (
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      (默认)
                    </Text>
                  )}
                </Space>
              </Radio>
            ))}
          </Space>
        </Radio.Group>
      )}
    </Modal>
  );
}
