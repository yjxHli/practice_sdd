import { useEffect, useState } from 'react';
import { Card, Statistic, Row, Col, Table, Tag, Typography } from 'antd';
import { message } from '@/utils/message';
import {
  UserOutlined,
  BankOutlined,
  FileTextOutlined,
  FileSearchOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { adminApi } from '@/services/admin';
import type { User, Company } from '@/types';
import { UserRole, UserStatus, CompanyStatus } from '@/types';
import Loading from '@/components/common/Loading';

const { Title, Text } = Typography;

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

const userStatusColors: Record<string, string> = {
  ACTIVE: 'green',
  DISABLED: 'red',
};

const userStatusLabels: Record<string, string> = {
  ACTIVE: '正常',
  DISABLED: '已禁用',
};

const companyStatusColors: Record<string, string> = {
  ACTIVE: 'green',
  DISABLED: 'red',
};

const companyStatusLabels: Record<string, string> = {
  ACTIVE: '正常',
  DISABLED: '已禁用',
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<{ totalUsers: number; totalCompanies: number; totalJobs: number; totalApplications: number } | null>(null);
  const [recentCompanies, setRecentCompanies] = useState<Company[]>([]);
  const [recentUsers, setRecentUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [statsRes, companiesRes, usersRes] = await Promise.all([
          adminApi.getStats(),
          adminApi.getCompanies({ page: 1, pageSize: 5 }),
          adminApi.getUsers({ page: 1, pageSize: 5 }),
        ]);
        setStats(statsRes.data);
        setRecentCompanies(companiesRes.data.items || []);
        setRecentUsers(usersRes.data.items || []);
      } catch {
        message.error('加载数据失败');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <Loading />;

  const companyColumns = [
    {
      title: '公司名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '行业',
      dataIndex: 'industry',
      key: 'industry',
      render: (v: string) => v || '-',
    },
    {
      title: '规模',
      dataIndex: 'scale',
      key: 'scale',
      render: (v: string) => v || '-',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: CompanyStatus) => (
        <Tag color={companyStatusColors[status] || 'default'}>
          {companyStatusLabels[status] || status}
        </Tag>
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (v: string) => dayjs(v).format('YYYY-MM-DD'),
    },
  ];

  const userColumns = [
    {
      title: '手机号',
      dataIndex: 'phone',
      key: 'phone',
    },
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
      render: (v: string) => v || '-',
    },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
      render: (role: UserRole) => (
        <Tag color={roleColors[role] || 'default'}>{roleLabels[role] || role}</Tag>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: UserStatus) => (
        <Tag color={userStatusColors[status] || 'default'}>
          {userStatusLabels[status] || status}
        </Tag>
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (v: string) => dayjs(v).format('YYYY-MM-DD'),
    },
  ];

  return (
    <div>
      <Title level={4} style={{ marginBottom: 24 }}>管理后台</Title>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="用户总数"
              value={stats?.totalUsers ?? 0}
              prefix={<UserOutlined />}
              valueStyle={{ color: '#3b82f6' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="企业总数"
              value={stats?.totalCompanies ?? 0}
              prefix={<BankOutlined />}
              valueStyle={{ color: '#10b981' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="职位总数"
              value={stats?.totalJobs ?? 0}
              prefix={<FileTextOutlined />}
              valueStyle={{ color: '#f59e0b' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="投递总数"
              value={stats?.totalApplications ?? 0}
              prefix={<FileSearchOutlined />}
              valueStyle={{ color: '#8b5cf6' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title="最近企业">
            <Table
              dataSource={recentCompanies}
              columns={companyColumns}
              rowKey="id"
              pagination={false}
              size="small"
              locale={{ emptyText: '暂无数据' }}
            />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="最近用户">
            <Table
              dataSource={recentUsers}
              columns={userColumns}
              rowKey="id"
              pagination={false}
              size="small"
              locale={{ emptyText: '暂无数据' }}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
}
