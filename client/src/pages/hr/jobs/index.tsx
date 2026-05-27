import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Table, Tag, Button, Space, Typography, Input, Switch, Popconfirm, Tooltip } from 'antd';
import { message } from '@/utils/message';
import { PlusOutlined, SearchOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { jobsApi } from '@/services/jobs';
import { useAuthStore } from '@/stores/authStore';
import type { Job } from '@/types';
import { JobType } from '@/types';
import Loading from '@/components/common/Loading';
import Empty from '@/components/common/Empty';

const { Title } = Typography;

const typeLabels: Record<string, string> = {
  FULL_TIME: '全职',
  PART_TIME: '兼职',
  INTERNSHIP: '实习',
};

const statusColors: Record<string, string> = {
  ACTIVE: 'green',
  INACTIVE: 'default',
};

const statusLabels: Record<string, string> = {
  ACTIVE: '招聘中',
  INACTIVE: '已停用',
};

export default function HRJobs() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [toggling, setToggling] = useState<Record<string, boolean>>({});

  const fetchJobs = useCallback(async () => {
    if (!user?.companyId) return;
    setLoading(true);
    try {
      const res = await jobsApi.getByCompany(user.companyId);
      setJobs(res.data.items || []);
    } catch {
      message.error('加载职位列表失败');
    } finally {
      setLoading(false);
    }
  }, [user?.companyId]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const handleToggle = async (record: Job) => {
    const newStatus = record.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      setToggling((prev) => ({ ...prev, [record.id]: true }));
      if (newStatus === 'ACTIVE') {
        await jobsApi.activate(record.id);
      } else {
        await jobsApi.deactivate(record.id);
      }
      message.success(newStatus === 'ACTIVE' ? '职位已激活' : '职位已停用');
      setJobs((prev) =>
        prev.map((j) => (j.id === record.id ? { ...j, status: newStatus as Job['status'] } : j)),
      );
    } catch {
      message.error('操作失败');
    } finally {
      setToggling((prev) => ({ ...prev, [record.id]: false }));
    }
  };

  const filteredJobs = jobs.filter((job) =>
    job.title.toLowerCase().includes(search.toLowerCase()),
  );

  const columns = [
    {
      title: '职位名称',
      dataIndex: 'title',
      key: 'title',
      width: 200,
    },
    {
      title: '部门',
      dataIndex: 'department',
      key: 'department',
      width: 120,
      render: (v: string) => v || '-',
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      width: 100,
      render: (v: JobType) => typeLabels[v] || v,
    },
    {
      title: '薪资',
      key: 'salary',
      width: 140,
      render: (_: unknown, record: Job) =>
        `${(record.salaryMin / 1000).toFixed(0)}K-${(record.salaryMax / 1000).toFixed(0)}K`,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => (
        <Tag color={statusColors[status] || 'default'}>{statusLabels[status] || status}</Tag>
      ),
    },
    {
      title: '投递数',
      key: 'applications',
      width: 80,
      render: () => '-',
    },
    {
      title: '操作',
      key: 'actions',
      width: 100,
      render: (_: unknown, record: Job) => (
        <Space onClick={(e) => e.stopPropagation()}>
          <Popconfirm
            title={record.status === 'ACTIVE' ? '确认停用该职位？' : '确认激活该职位？'}
            onConfirm={() => handleToggle(record)}
          >
            <Tooltip title={record.status === 'ACTIVE' ? '停用' : '激活'}>
              <Switch
                checked={record.status === 'ACTIVE'}
                loading={toggling[record.id]}
                size="small"
              />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  if (loading) return <Loading />;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0 }}>职位管理</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/hr/jobs/create')}>
          发布职位
        </Button>
      </div>

      <Card styles={{ body: { padding: '16px 24px' } }} style={{ marginBottom: 16 }}>
        <Input
          placeholder="搜索职位名称"
          prefix={<SearchOutlined />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ width: 300 }}
          allowClear
        />
      </Card>

      <Card>
        {filteredJobs.length === 0 ? (
          <Empty description={jobs.length === 0 ? '暂无职位，点击上方按钮发布' : '未找到匹配的职位'} />
        ) : (
          <Table
            dataSource={filteredJobs}
            columns={columns}
            rowKey="id"
            pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (total) => `共 ${total} 个职位` }}
            onRow={(record) => ({
              onClick: () => navigate(`/hr/jobs/${record.id}/edit`),
              style: { cursor: 'pointer' },
            })}
          />
        )}
      </Card>
    </div>
  );
}
