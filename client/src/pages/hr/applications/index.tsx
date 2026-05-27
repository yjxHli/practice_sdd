import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Table, Tag, Select, Space, Typography } from 'antd';
import dayjs from 'dayjs';
import { applicationsApi } from '@/services/applications';
import { jobsApi } from '@/services/jobs';
import { useAuthStore } from '@/stores/authStore';
import type { Application, Job } from '@/types';
import { ApplicationStatus } from '@/types';
import Loading from '@/components/common/Loading';
import Empty from '@/components/common/Empty';

const { Title } = Typography;

const statusColors: Record<string, string> = {
  APPLIED: 'blue', VIEWED: 'processing', INTERVIEW_INVITED: 'purple',
  INTERVIEW_PASSED: 'cyan', OFFER_SENT: 'gold', OFFER_ACCEPTED: 'green',
  OFFER_DECLINED: 'red', NOT_SUITABLE: 'red', WITHDRAWN: 'default',
};

const statusLabels: Record<string, string> = {
  APPLIED: '已投递', VIEWED: '已查看', INTERVIEW_INVITED: '面试邀约',
  INTERVIEW_PASSED: '面试通过', OFFER_SENT: 'Offer已发', OFFER_ACCEPTED: '已接受',
  OFFER_DECLINED: '已拒绝', NOT_SUITABLE: '不合适', WITHDRAWN: '已撤回',
};

const statusOptions = Object.entries(ApplicationStatus).map(([, value]) => ({
  label: statusLabels[value] || value,
  value,
}));

export default function HRApplications() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const [applications, setApplications] = useState<Application[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string | undefined>();
  const [filterJobId, setFilterJobId] = useState<string | undefined>();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [jobs, setJobs] = useState<Job[]>([]);

  const fetchJobs = useCallback(async () => {
    if (!user?.companyId) return;
    try {
      const res = await jobsApi.getByCompany(user.companyId);
      setJobs(res.data.items || []);
    } catch {
      // ignore
    }
  }, [user?.companyId]);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await applicationsApi.getCompany({
        page,
        pageSize,
        status: filterStatus || undefined,
        jobId: filterJobId || undefined,
      });
      setApplications(res.data.items || []);
      setTotal(res.data.total || 0);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, filterStatus, filterJobId]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const handleTableChange = (pagination: { current?: number; pageSize?: number }) => {
    if (pagination.current) setPage(pagination.current);
    if (pagination.pageSize) {
      setPageSize(pagination.pageSize);
      setPage(1);
    }
  };

  const jobOptions = jobs.map((job) => ({ label: job.title, value: job.id }));

  const columns = [
    {
      title: '候选人',
      dataIndex: 'candidateId',
      key: 'candidateId',
      width: 130,
      render: (v: string) => v?.slice(0, 8) || '未知',
    },
    {
      title: '职位',
      key: 'jobId',
      width: 200,
      render: (_: unknown, record: Application) => {
        const job = jobs.find((j) => j.id === record.jobId);
        return job?.title || record.jobId?.slice(0, 8) || '未知';
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 130,
      render: (status: string) => (
        <Tag color={statusColors[status] || 'default'}>{statusLabels[status] || status}</Tag>
      ),
    },
    {
      title: '投递时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 160,
      render: (v: string) => (v ? dayjs(v).format('YYYY-MM-DD HH:mm') : '-'),
    },
    {
      title: '操作',
      key: 'actions',
      width: 100,
      render: (_: unknown, record: Application) => (
        <a onClick={(e) => { e.stopPropagation(); navigate(`/hr/applications/${record.id}`); }}>
          查看详情
        </a>
      ),
    },
  ];

  return (
    <div>
      <Title level={4} style={{ marginBottom: 16 }}>投递管理</Title>

      <Card styles={{ body: { padding: '16px 24px' } }} style={{ marginBottom: 16 }}>
        <Space size="middle" wrap>
          <Select
            placeholder="筛选状态"
            value={filterStatus}
            onChange={(v) => { setFilterStatus(v); setPage(1); }}
            allowClear
            style={{ width: 160 }}
            options={statusOptions}
          />
          <Select
            placeholder="筛选职位"
            value={filterJobId}
            onChange={(v) => { setFilterJobId(v); setPage(1); }}
            allowClear
            style={{ width: 200 }}
            options={jobOptions}
          />
        </Space>
      </Card>

      <Card>
        {loading ? (
          <Loading />
        ) : applications.length === 0 ? (
          <Empty description="暂无投递记录" />
        ) : (
          <Table
            dataSource={applications}
            columns={columns}
            rowKey="id"
            pagination={{
              current: page,
              pageSize,
              total,
              showSizeChanger: true,
              showTotal: (t) => `共 ${t} 条记录`,
            }}
            onChange={handleTableChange}
            onRow={(record) => ({
              onClick: () => navigate(`/hr/applications/${record.id}`),
              style: { cursor: 'pointer' },
            })}
          />
        )}
      </Card>
    </div>
  );
}
