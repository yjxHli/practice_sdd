import { useCallback, useEffect, useState } from 'react';
import { Table, Tag, Select, Button } from 'antd';
import { EyeOutlined } from '@ant-design/icons';
import { message } from '@/utils/message';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { ApplicationStatus } from '@/types';
import type { Application } from '@/types';
import { applicationsApi } from '@/services/applications';
import { companiesApi } from '@/services/companies';
import Loading from '@/components/common/Loading';
import Empty from '@/components/common/Empty';

const statusColors: Record<string, string> = {
  APPLIED: 'blue',
  VIEWED: 'processing',
  INTERVIEW_INVITED: 'purple',
  INTERVIEW_PASSED: 'cyan',
  OFFER_SENT: 'gold',
  OFFER_ACCEPTED: 'green',
  OFFER_DECLINED: 'red',
  NOT_SUITABLE: 'red',
  WITHDRAWN: 'default',
};

const statusLabels: Record<string, string> = {
  APPLIED: '已投递',
  VIEWED: '已查看',
  INTERVIEW_INVITED: '面试邀请',
  INTERVIEW_PASSED: '面试通过',
  OFFER_SENT: '已发Offer',
  OFFER_ACCEPTED: '已接受',
  OFFER_DECLINED: '已拒绝',
  NOT_SUITABLE: '不合适',
  WITHDRAWN: '已撤回',
};

export default function ApplicationsPage() {
  const navigate = useNavigate();
  const [applications, setApplications] = useState<Application[]>([]);
  const [companyMap, setCompanyMap] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string | undefined>();
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const pageSize = 10;

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const params: { page: number; pageSize: number; status?: string } = { page, pageSize };
      if (statusFilter) params.status = statusFilter;
      const res = await applicationsApi.getMy(params);
      setApplications(res.data.items);
      setTotal(res.data.total);

      const companyIds = [...new Set(res.data.items.map((a) => a.companyId))];
      const newCompanyMap: Record<string, string> = {};
      await Promise.all(
        companyIds.map(async (id) => {
          try {
            const companyRes = await companiesApi.getById(id);
            newCompanyMap[id] = companyRes.data.name;
          } catch {
            newCompanyMap[id] = '未知企业';
          }
        }),
      );
      setCompanyMap((prev) => ({ ...prev, ...newCompanyMap }));
    } catch {
      setError(true);
      message.error('加载投递列表失败');
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const columns = [
    {
      title: '公司',
      dataIndex: 'companyId',
      render: (id: string) => companyMap[id] || <Loading />,
    },
    {
      title: '职位',
      dataIndex: 'jobId',
      key: 'jobId',
    },
    {
      title: '状态',
      dataIndex: 'status',
      render: (status: string) => (
        <Tag color={statusColors[status] || 'default'}>{statusLabels[status] || status}</Tag>
      ),
    },
    {
      title: '投递时间',
      dataIndex: 'createdAt',
      render: (t: string) => dayjs(t).format('YYYY-MM-DD HH:mm'),
    },
    {
      title: '操作',
      render: (_: unknown, record: Application) => (
        <Button
          type="link"
          icon={<EyeOutlined />}
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/applications/${record.id}`);
          }}
        >
          查看详情
        </Button>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 16 }}>
        <Select
          allowClear
          placeholder="筛选状态"
          style={{ width: 160 }}
          value={statusFilter}
          onChange={(val) => {
            setStatusFilter(val);
            setPage(1);
          }}
          options={Object.values(ApplicationStatus).map((s) => ({
            label: statusLabels[s],
            value: s,
          }))}
        />
      </div>

      {error ? (
        <div style={{ textAlign: 'center', padding: 48 }}>
          <span style={{ color: '#ff4d4f' }}>加载失败，请稍后重试</span>
        </div>
      ) : (
        <Table
          rowKey="id"
          columns={columns}
          dataSource={applications}
          loading={loading}
          locale={{ emptyText: <Empty description="暂无投递记录" /> }}
          pagination={{
            current: page,
            pageSize,
            total,
            onChange: (p) => setPage(p),
            showTotal: (t) => `共 ${t} 条`,
          }}
          onRow={(record) => ({
            onClick: () => navigate(`/applications/${record.id}`),
            style: { cursor: 'pointer' },
          })}
        />
      )}
    </div>
  );
}
