import { useEffect, useState, useCallback } from 'react';
import { Card, Table, Tag, Button, Space, Typography, Select, Popconfirm } from 'antd';
import { message } from '@/utils/message';
import dayjs from 'dayjs';
import { adminApi } from '@/services/admin';
import type { User } from '@/types';
import { UserRole, UserStatus } from '@/types';
import Loading from '@/components/common/Loading';
import Empty from '@/components/common/Empty';

const { Title } = Typography;

const roleLabels: Record<string, string> = {
  CANDIDATE: '求职者',
  HR: 'HR',
  ADMIN: '管理员',
};

const roleColors: Record<string, string> = {
  CANDIDATE: 'blue',
  HR: 'purple',
  ADMIN: 'red',
};

const statusColors: Record<string, string> = {
  ACTIVE: 'green',
  DISABLED: 'red',
};

const statusLabels: Record<string, string> = {
  ACTIVE: '正常',
  DISABLED: '已禁用',
};

const roleOptions = [
  { label: '全部角色', value: '' },
  { label: '求职者', value: UserRole.CANDIDATE },
  { label: 'HR', value: UserRole.HR },
  { label: '管理员', value: UserRole.ADMIN },
];

const statusOptions = [
  { label: '全部状态', value: '' },
  { label: '正常', value: UserStatus.ACTIVE },
  { label: '已禁用', value: UserStatus.DISABLED },
];

export default function AdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [filterRole, setFilterRole] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [toggling, setToggling] = useState<Record<string, boolean>>({});

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getUsers({
        page,
        pageSize,
        role: filterRole || undefined,
        status: filterStatus || undefined,
      });
      setUsers(res.data.items || []);
      setTotal(res.data.total || 0);
    } catch {
      message.error('加载用户列表失败');
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, filterRole, filterStatus]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleTableChange = (pagination: { current?: number; pageSize?: number }) => {
    if (pagination.current) setPage(pagination.current);
    if (pagination.pageSize) {
      setPageSize(pagination.pageSize);
      setPage(1);
    }
  };

  const handleToggle = async (record: User) => {
    const newStatus = record.status === UserStatus.ACTIVE ? UserStatus.DISABLED : UserStatus.ACTIVE;
    try {
      setToggling((prev) => ({ ...prev, [record.id]: true }));
      await adminApi.toggleUserStatus(record.id);
      message.success(newStatus === UserStatus.ACTIVE ? '已启用' : '已禁用');
      setUsers((prev) =>
        prev.map((u) => (u.id === record.id ? { ...u, status: newStatus } : u)),
      );
    } catch {
      message.error('操作失败');
    } finally {
      setToggling((prev) => ({ ...prev, [record.id]: false }));
    }
  };

  const columns = [
    {
      title: '手机号',
      dataIndex: 'phone',
      key: 'phone',
      width: 140,
    },
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
      width: 100,
      render: (v: string) => v || '-',
    },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
      width: 100,
      render: (role: UserRole) => (
        <Tag color={roleColors[role] || 'default'}>{roleLabels[role] || role}</Tag>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: UserStatus) => (
        <Tag color={statusColors[status] || 'default'}>{statusLabels[status] || status}</Tag>
      ),
    },
    {
      title: '所属公司',
      dataIndex: 'companyId',
      key: 'companyId',
      width: 140,
      render: (v: string) => v || '-',
    },
    {
      title: '注册时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 120,
      render: (v: string) => dayjs(v).format('YYYY-MM-DD'),
    },
    {
      title: '操作',
      key: 'actions',
      width: 100,
      render: (_: unknown, record: User) => (
        <Popconfirm
          title={
            record.status === UserStatus.ACTIVE
              ? '确认禁用该用户？'
              : '确认启用该用户？'
          }
          onConfirm={() => handleToggle(record)}
        >
          <Button
            type="link"
            size="small"
            danger={record.status === UserStatus.ACTIVE}
            loading={toggling[record.id]}
          >
            {record.status === UserStatus.ACTIVE ? '禁用' : '启用'}
          </Button>
        </Popconfirm>
      ),
    },
  ];

  return (
    <div>
      <Title level={4} style={{ marginBottom: 16 }}>用户管理</Title>

      <Card styles={{ body: { padding: '16px 24px' } }} style={{ marginBottom: 16 }}>
        <Space size="middle" wrap>
          <Select
            placeholder="筛选角色"
            value={filterRole}
            onChange={(v) => { setFilterRole(v); setPage(1); }}
            style={{ width: 140 }}
            options={roleOptions}
          />
          <Select
            placeholder="筛选状态"
            value={filterStatus}
            onChange={(v) => { setFilterStatus(v); setPage(1); }}
            style={{ width: 140 }}
            options={statusOptions}
          />
        </Space>
      </Card>

      <Card>
        {loading ? (
          <Loading />
        ) : users.length === 0 ? (
          <Empty description="暂无用户数据" />
        ) : (
          <Table
            dataSource={users}
            columns={columns}
            rowKey="id"
            pagination={{
              current: page,
              pageSize,
              total,
              showSizeChanger: true,
              showTotal: (t) => `共 ${t} 个用户`,
            }}
            onChange={handleTableChange}
          />
        )}
      </Card>
    </div>
  );
}
