import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Table, Tag, Button, Space, Typography, Input, Popconfirm } from 'antd';
import { message } from '@/utils/message';
import { PlusOutlined, SearchOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { adminApi } from '@/services/admin';
import type { Company } from '@/types';
import { CompanyStatus } from '@/types';
import Loading from '@/components/common/Loading';
import Empty from '@/components/common/Empty';

const { Title } = Typography;

const statusColors: Record<string, string> = {
  ACTIVE: 'green',
  DISABLED: 'red',
};

const statusLabels: Record<string, string> = {
  ACTIVE: '正常',
  DISABLED: '已禁用',
};

export default function AdminCompanies() {
  const navigate = useNavigate();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [toggling, setToggling] = useState<Record<string, boolean>>({});

  const fetchCompanies = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getCompanies({
        page,
        pageSize,
        search: search || undefined,
      });
      setCompanies(res.data.items || []);
      setTotal(res.data.total || 0);
    } catch {
      message.error('加载企业列表失败');
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, search]);

  useEffect(() => {
    fetchCompanies();
  }, [fetchCompanies]);

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleTableChange = (pagination: { current?: number; pageSize?: number }) => {
    if (pagination.current) setPage(pagination.current);
    if (pagination.pageSize) {
      setPageSize(pagination.pageSize);
      setPage(1);
    }
  };

  const handleToggle = async (record: Company) => {
    try {
      setToggling((prev) => ({ ...prev, [record.id]: true }));
      await adminApi.disableCompany(record.id);
      message.success(record.status === CompanyStatus.ACTIVE ? '已禁用' : '已启用');
      setCompanies((prev) =>
        prev.map((c) =>
          c.id === record.id
            ? { ...c, status: c.status === CompanyStatus.ACTIVE ? CompanyStatus.DISABLED : CompanyStatus.ACTIVE }
            : c,
        ),
      );
    } catch {
      message.error('操作失败');
    } finally {
      setToggling((prev) => ({ ...prev, [record.id]: false }));
    }
  };

  const columns = [
    {
      title: '公司名称',
      dataIndex: 'name',
      key: 'name',
      width: 200,
    },
    {
      title: '行业',
      dataIndex: 'industry',
      key: 'industry',
      width: 120,
      render: (v: string) => v || '-',
    },
    {
      title: '规模',
      dataIndex: 'scale',
      key: 'scale',
      width: 120,
      render: (v: string) => v || '-',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: CompanyStatus) => (
        <Tag color={statusColors[status] || 'default'}>{statusLabels[status] || status}</Tag>
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 120,
      render: (v: string) => dayjs(v).format('YYYY-MM-DD'),
    },
    {
      title: '操作',
      key: 'actions',
      width: 160,
      render: (_: unknown, record: Company) => (
        <Space>
          <Button
            type="link"
            size="small"
            onClick={() => navigate(`/admin/companies/${record.id}/edit`)}
          >
            编辑
          </Button>
          <Popconfirm
            title={
              record.status === CompanyStatus.ACTIVE
                ? '确认禁用该企业？'
                : '确认启用该企业？'
            }
            onConfirm={() => handleToggle(record)}
          >
            <Button type="link" size="small" danger={record.status === CompanyStatus.ACTIVE} loading={toggling[record.id]}>
              {record.status === CompanyStatus.ACTIVE ? '禁用' : '启用'}
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0 }}>企业管理</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/admin/companies/create')}>
          创建企业
        </Button>
      </div>

      <Card styles={{ body: { padding: '16px 24px' } }} style={{ marginBottom: 16 }}>
        <Input.Search
          placeholder="搜索企业名称"
          prefix={<SearchOutlined />}
          value={search}
          onChange={(e) => handleSearch(e.target.value)}
          onSearch={handleSearch}
          style={{ width: 300 }}
          allowClear
        />
      </Card>

      <Card>
        {loading ? (
          <Loading />
        ) : companies.length === 0 ? (
          <Empty description="暂无企业数据" />
        ) : (
          <Table
            dataSource={companies}
            columns={columns}
            rowKey="id"
            pagination={{
              current: page,
              pageSize,
              total,
              showSizeChanger: true,
              showTotal: (t) => `共 ${t} 家企业`,
            }}
            onChange={handleTableChange}
          />
        )}
      </Card>
    </div>
  );
}
