import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Typography, Space, Descriptions, Avatar, Spin, Empty, Alert, Tag } from 'antd';
import { BankOutlined, EnvironmentOutlined, TeamOutlined, GlobalOutlined } from '@ant-design/icons';
import { companiesApi } from '@/services/companies';
import { jobsApi } from '@/services/jobs';
import JobCard from '@/components/business/JobCard';
import ApplyFlow from './apply-flow';
import type { Company, Job } from '@/types';

const { Title, Paragraph } = Typography;

export default function CompanyDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [company, setCompany] = useState<Company | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [applyJobId, setApplyJobId] = useState<string | null>(null);
  const [applyVisible, setApplyVisible] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError(null);
    Promise.all([companiesApi.getById(id), jobsApi.getByCompany(id)])
      .then(([companyRes, jobsRes]) => {
        setCompany(companyRes.data);
        setJobs(jobsRes.data.items);
      })
      .catch(() => {
        setError('加载企业详情失败，请稍后重试');
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleApply = (jobId: string) => {
    setApplyJobId(jobId);
    setApplyVisible(true);
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: 80 }}>
        <Spin size="large" />
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ maxWidth: 900, margin: '24px auto', padding: 24 }}>
        <Alert message={error} type="error" showIcon />
      </div>
    );
  }

  if (!company) {
    return (
      <div style={{ padding: 80 }}>
        <Empty description="企业不存在" />
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: 24 }}>
      <div
        style={{
          background: '#fff',
          borderRadius: 12,
          padding: 32,
          marginBottom: 24,
        }}
      >
        <Space align="start" size={20}>
          <Avatar
            size={72}
            src={company.logo}
            icon={<BankOutlined />}
            shape="square"
            style={{ borderRadius: 12, flexShrink: 0 }}
          />
          <div style={{ flex: 1 }}>
            <Title level={3} style={{ marginBottom: 8 }}>
              {company.name}
            </Title>
            <Space size={16} wrap style={{ marginBottom: 12 }}>
              {company.scale && (
                <Space size={4}>
                  <TeamOutlined style={{ color: '#999' }} />
                  <Typography.Text type="secondary">{company.scale}</Typography.Text>
                </Space>
              )}
              {company.industry && (
                <Tag color="blue">{company.industry}</Tag>
              )}
            </Space>
            <Paragraph type="secondary" style={{ marginBottom: 12, fontSize: 14 }}>
              {company.description}
            </Paragraph>
            <Space size={24} wrap>
              {company.address && (
                <Space size={4}>
                  <EnvironmentOutlined style={{ color: '#999' }} />
                  <Typography.Text type="secondary">{company.address}</Typography.Text>
                </Space>
              )}
              {company.website && (
                <Space size={4}>
                  <GlobalOutlined style={{ color: '#999' }} />
                  <a href={company.website} target="_blank" rel="noopener noreferrer">
                    {company.website}
                  </a>
                </Space>
              )}
            </Space>
          </div>
        </Space>
      </div>

      <Title level={4} style={{ marginBottom: 16 }}>
        在招职位 ({jobs.length})
      </Title>

      {jobs.length === 0 ? (
        <Empty description="暂无在招职位" />
      ) : (
        <Space direction="vertical" size={16} style={{ width: '100%' }}>
          {jobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              showApply
              onApply={() => handleApply(job.id)}
            />
          ))}
        </Space>
      )}

      {applyJobId && (
        <ApplyFlow
          jobId={applyJobId}
          visible={applyVisible}
          onClose={() => {
            setApplyVisible(false);
            setApplyJobId(null);
          }}
        />
      )}
    </div>
  );
}
