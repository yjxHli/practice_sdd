import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Descriptions, Tag, Button, Space, Typography, Image } from 'antd';
import { message } from '@/utils/message';
import { EditOutlined, EnvironmentOutlined, GlobalOutlined } from '@ant-design/icons';
import { companiesApi } from '@/services/companies';
import type { Company } from '@/types';
import Loading from '@/components/common/Loading';

const { Title } = Typography;

const statusMap: Record<string, { color: string; label: string }> = {
  ACTIVE: { color: 'green', label: '正常' },
  DISABLED: { color: 'red', label: '已禁用' },
};

export default function HRCompany() {
  const navigate = useNavigate();
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    companiesApi.getMine()
      .then((res) => setCompany(res.data))
      .catch(() => message.error('加载公司信息失败'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;
  if (!company) return <div style={{ textAlign: 'center', padding: 48 }}>暂无公司信息</div>;

  const status = statusMap[company.status] || { color: 'default', label: company.status };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title level={4} style={{ margin: 0 }}>公司信息</Title>
        <Button
          type="primary"
          icon={<EditOutlined />}
          onClick={() => navigate('/hr/company/edit')}
        >
          编辑
        </Button>
      </div>

      <Card>
        <div style={{ display: 'flex', gap: 24, marginBottom: 24 }}>
          {company.logo ? (
            <Image src={company.logo} width={80} height={80} style={{ borderRadius: 8, objectFit: 'cover' }} />
          ) : (
            <div style={{
              width: 80, height: 80, borderRadius: 8, background: '#f0f0f0',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 28, color: '#999', flexShrink: 0,
            }}>
              {company.name?.charAt(0) || '企'}
            </div>
          )}
          <div>
            <Title level={4} style={{ margin: '0 0 4px' }}>{company.name}</Title>
            <Space>
              <Tag color={status.color}>{status.label}</Tag>
              {company.industry && <Tag>{company.industry}</Tag>}
              {company.scale && <Tag>{company.scale}</Tag>}
            </Space>
          </div>
        </div>

        <Descriptions bordered column={{ xs: 1, sm: 2 }}>
          <Descriptions.Item label="公司简介">
            {company.description || '-'}
          </Descriptions.Item>
          <Descriptions.Item label="公司地址">
            <Space><EnvironmentOutlined />{company.address || '-'}</Space>
          </Descriptions.Item>
          <Descriptions.Item label="公司网站">
            {company.website ? (
              <a href={company.website} target="_blank" rel="noopener noreferrer">
                <Space><GlobalOutlined />{company.website}</Space>
              </a>
            ) : '-'}
          </Descriptions.Item>
        </Descriptions>
      </Card>
    </div>
  );
}
