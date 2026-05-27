import { useState, useEffect } from 'react';
import { Button, Row, Col, Spin, Empty, Typography, Alert } from 'antd';
import { message } from '@/utils/message';
import { PlusOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { resumesApi } from '@/services/resumes';
import ResumeCard from '@/components/business/ResumeCard';
import type { Resume } from '@/types';

const { Title } = Typography;

export default function ResumeListPage() {
  const navigate = useNavigate();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchResumes = () => {
    setLoading(true);
    setError(null);
    resumesApi
      .getList()
      .then((res) => setResumes(res.data))
      .catch(() => setError('加载简历列表失败'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchResumes();
  }, []);

  const handleSetDefault = async (id: string) => {
    try {
      await resumesApi.setDefault(id);
      message.success('已设为默认简历');
      fetchResumes();
    } catch {
      message.error('操作失败');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await resumesApi.delete(id);
      message.success('删除成功');
      fetchResumes();
    } catch {
      message.error('删除失败');
    }
  };

  return (
    <div style={{ padding: 24, maxWidth: 1200, margin: '0 auto' }}>
      <div
        style={{
          marginBottom: 24,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Title level={4} style={{ margin: 0 }}>
          简历管理
        </Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/resumes/create')}>
          创建简历
        </Button>
      </div>

      {error && (
        <Alert message={error} type="error" showIcon closable style={{ marginBottom: 16 }} />
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: 80 }}>
          <Spin size="large" />
        </div>
      ) : resumes.length === 0 ? (
        <div style={{ padding: 80 }}>
          <Empty description="暂无简历">
            <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/resumes/create')}>
              创建简历
            </Button>
          </Empty>
        </div>
      ) : (
        <Row gutter={[16, 16]}>
          {resumes.map((resume) => (
            <Col key={resume.id} xs={24} sm={12} lg={8}>
              <ResumeCard
                resume={resume}
                onClick={(id) => navigate(`/resumes/${id}/edit`)}
                onSetDefault={handleSetDefault}
                onDelete={handleDelete}
              />
            </Col>
          ))}
        </Row>
      )}
    </div>
  );
}
