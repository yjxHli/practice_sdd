import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Statistic, Row, Col, Table, Tag, Button, Space, Typography } from 'antd';
import { message } from '@/utils/message';
import {
  PlusOutlined,
  FileSearchOutlined,
  AuditOutlined,
  TeamOutlined,
  FileTextOutlined,
  RightOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { companiesApi } from '@/services/companies';
import { jobsApi } from '@/services/jobs';
import { applicationsApi } from '@/services/applications';
import { useAuthStore } from '@/stores/authStore';
import type { Job, Application, Company } from '@/types';
import { ApplicationStatus } from '@/types';
import Loading from '@/components/common/Loading';

const { Title, Text } = Typography;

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

const pendingStatuses: ApplicationStatus[] = [
  ApplicationStatus.APPLIED,
  ApplicationStatus.VIEWED,
  ApplicationStatus.INTERVIEW_INVITED,
  ApplicationStatus.INTERVIEW_PASSED,
];

export default function HRDashboard() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const [company, setCompany] = useState<Company | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const compRes = await companiesApi.getMine();
      const companyData = compRes.data;
      setCompany(companyData);

      let jobsData: Job[] = [];
      let appsData: Application[] = [];

      if (companyData?.id) {
        const [jobsRes, appsRes] = await Promise.all([
          jobsApi.getByCompany(companyData.id),
          applicationsApi.getCompany({ pageSize: 100 }),
        ]);
        jobsData = jobsRes.data.items || [];
        appsData = appsRes.data.items || [];
      }

      setJobs(jobsData);
      setApplications(appsData);
    } catch {
      message.error('加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) return <Loading />;

  const activeJobs = jobs.filter((j) => j.status === 'ACTIVE');
  const totalApps = applications.length;
  const pendingApps = applications.filter((a) => pendingStatuses.includes(a.status));
  const todayStart = dayjs().startOf('day').toISOString();
  const todayApps = applications.filter(
    (a) => a.createdAt && dayjs(a.createdAt).isAfter(dayjs(todayStart)),
  );

  const recentApps = [...applications]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const appColumns = [
    {
      title: '候选人',
      dataIndex: 'candidateId',
      key: 'candidateId',
      render: (_: string, record: Application) => (
        <Text>{record.candidateId?.slice(0, 8) || '未知'}</Text>
      ),
    },
    {
      title: '职位',
      dataIndex: 'jobId',
      key: 'jobId',
      render: (_: string, record: Application) => {
        const job = jobs.find((j) => j.id === record.jobId);
        return <Text>{job?.title || record.jobId?.slice(0, 8) || '未知'}</Text>;
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={statusColors[status] || 'default'}>{statusLabels[status] || status}</Tag>
      ),
    },
    {
      title: '投递时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (v: string) => dayjs(v).format('MM-DD HH:mm'),
    },
  ];

  return (
    <div>
      <Title level={4} style={{ marginBottom: 24 }}>
        {company?.name ? `${company.name} - ` : ''}工作台
      </Title>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="在招职位"
              value={activeJobs.length}
              prefix={<FileTextOutlined />}
              valueStyle={{ color: '#3b82f6' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="总投递数"
              value={totalApps}
              prefix={<TeamOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="待处理"
              value={pendingApps.length}
              prefix={<AuditOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="今日新增投递"
              value={todayApps.length}
              prefix={<FileSearchOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
      </Row>

      <Card
        title="快捷操作"
        style={{ marginBottom: 24 }}
        styles={{ body: { padding: '16px 24px' } }}
      >
        <Space size="middle">
          <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/hr/jobs/create')}>
            发布职位
          </Button>
          <Button icon={<FileSearchOutlined />} onClick={() => navigate('/hr/applications')}>
            查看投递
          </Button>
          <Button icon={<AuditOutlined />} onClick={() => navigate('/hr/approvals')}>
            审批管理
          </Button>
        </Space>
      </Card>

      <Card
        title="最近投递"
        extra={
          <Button type="link" onClick={() => navigate('/hr/applications')}>
            查看全部 <RightOutlined />
          </Button>
        }
      >
        <Table
          dataSource={recentApps}
          columns={appColumns}
          rowKey="id"
          pagination={false}
          size="small"
          locale={{ emptyText: '暂无投递记录' }}
          onRow={(record) => ({
            onClick: () => navigate(`/hr/applications/${record.id}`),
            style: { cursor: 'pointer' },
          })}
        />
      </Card>
    </div>
  );
}
