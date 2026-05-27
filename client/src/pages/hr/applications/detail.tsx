import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card, Descriptions, Tag, Button, Space, Typography, Modal, Input, message,
} from 'antd';
import {
  EyeOutlined, CalendarOutlined, CloseCircleOutlined,
  CheckCircleOutlined, AuditOutlined, GiftOutlined, ArrowLeftOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { applicationsApi } from '@/services/applications';
import { jobsApi } from '@/services/jobs';
import { approvalsApi } from '@/services/approvals';
import { useAuthStore } from '@/stores/authStore';
import type { Application, Job, InterviewApproval } from '@/types';
import { ApplicationStatus } from '@/types';
import Loading from '@/components/common/Loading';
import ApplicationTimeline from '@/components/business/ApplicationTimeline';
import type { TimelineItem } from '@/components/business/ApplicationTimeline';
import InterviewForm from '@/components/business/InterviewForm';
import OfferForm from '@/components/business/OfferForm';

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

export default function HRApplicationDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);

  const [application, setApplication] = useState<Application | null>(null);
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [interviewOpen, setInterviewOpen] = useState(false);
  const [offerOpen, setOfferOpen] = useState(false);
  const [notSuitableOpen, setNotSuitableOpen] = useState(false);
  const [notSuitableReason, setNotSuitableReason] = useState('');
  const [approvals, setApprovals] = useState<InterviewApproval[]>([]);

  const fetchData = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const appRes = await applicationsApi.getById(id);
      const appData = appRes.data;
      setApplication(appData);

      if (appData.jobId) {
        try {
          const jobRes = await jobsApi.getById(appData.jobId);
          setJob(jobRes.data);
        } catch {
          // ignore
        }
      }

      try {
        const approvalRes = await approvalsApi.getPending();
        setApprovals(
          approvalRes.data.items?.filter((a: InterviewApproval) => a.applicationId === id) || [],
        );
      } catch {
        // ignore
      }
    } catch {
      message.error('加载投递信息失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const handleMarkViewed = async () => {
    if (!id) return;
    setActionLoading(true);
    try {
      await applicationsApi.markViewed(id);
      message.success('已标记为已查看');
      fetchData();
    } catch {
      message.error('操作失败');
    } finally {
      setActionLoading(false);
    }
  };

  const handleMarkNotSuitable = async () => {
    if (!id || !notSuitableReason.trim()) return;
    setActionLoading(true);
    try {
      await applicationsApi.notSuitable(id, { reason: notSuitableReason });
      message.success('已标记为不合适');
      setNotSuitableOpen(false);
      setNotSuitableReason('');
      fetchData();
    } catch {
      message.error('操作失败');
    } finally {
      setActionLoading(false);
    }
  };

  const handleInterviewResult = async (passed: boolean) => {
    if (!id) return;
    setActionLoading(true);
    try {
      await applicationsApi.interviewResult(id, { passed });
      message.success(passed ? '面试已通过' : '面试未通过');
      fetchData();
    } catch {
      message.error('操作失败');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCreateApproval = async () => {
    if (!id || !user?.id) return;
    setActionLoading(true);
    try {
      await approvalsApi.create({ applicationId: id, approverId: user.id });
      message.success('审批已发起');
      fetchData();
    } catch {
      message.error('操作失败');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <Loading />;
  if (!application) return <div style={{ textAlign: 'center', padding: 48 }}>投递信息不存在</div>;

  const status = application.status;
  const timelineItems: TimelineItem[] = (application.timeline || []).map((entry) => ({
    status: entry.toStatus as ApplicationStatus,
    createdAt: entry.createdAt,
    remark: entry.remark,
  }));

  const renderActions = () => {
    const btns: React.ReactNode[] = [];

    if (status === ApplicationStatus.APPLIED) {
      btns.push(
        <Button
          key="viewed"
          type="primary"
          icon={<EyeOutlined />}
          loading={actionLoading}
          onClick={handleMarkViewed}
        >
          标记已查看
        </Button>,
      );
    }

    if (status === ApplicationStatus.VIEWED) {
      btns.push(
        <Button
          key="interview"
          type="primary"
          icon={<CalendarOutlined />}
          onClick={() => setInterviewOpen(true)}
        >
          邀约面试
        </Button>,
        <Button
          key="notsuitable"
          danger
          icon={<CloseCircleOutlined />}
          onClick={() => setNotSuitableOpen(true)}
        >
          标记不合适
        </Button>,
      );
    }

    if (status === ApplicationStatus.INTERVIEW_INVITED) {
      btns.push(
        <Button
          key="pass"
          type="primary"
          icon={<CheckCircleOutlined />}
          loading={actionLoading}
          onClick={() => handleInterviewResult(true)}
        >
          面试通过
        </Button>,
        <Button
          key="fail"
          danger
          icon={<CloseCircleOutlined />}
          loading={actionLoading}
          onClick={() => handleInterviewResult(false)}
        >
          面试未通过
        </Button>,
      );
    }

    if (status === ApplicationStatus.INTERVIEW_PASSED) {
      btns.push(
        <Button
          key="approval"
          type="primary"
          icon={<AuditOutlined />}
          loading={actionLoading}
          onClick={handleCreateApproval}
        >
          发起审批
        </Button>,
        <Button
          key="offer"
          icon={<GiftOutlined />}
          onClick={() => setOfferOpen(true)}
        >
          发送Offer
        </Button>,
      );
    }

    return btns.length > 0 ? (
      <div style={{ marginTop: 24 }}>
        <Space>{btns}</Space>
      </div>
    ) : null;
  };

  return (
    <div>
      <Button
        type="link"
        icon={<ArrowLeftOutlined />}
        onClick={() => navigate('/hr/applications')}
        style={{ padding: 0, marginBottom: 16 }}
      >
        返回投递列表
      </Button>

      <Title level={4} style={{ marginBottom: 24 }}>
        投递详情
        <Tag color={statusColors[status] || 'default'} style={{ marginLeft: 12 }}>
          {statusLabels[status] || status}
        </Tag>
      </Title>

      <Card title="候选人信息" style={{ marginBottom: 16 }}>
        <Descriptions column={{ xs: 1, sm: 2 }} size="small">
          <Descriptions.Item label="候选人ID">{application.candidateId?.slice(0, 8) || '未知'}</Descriptions.Item>
        </Descriptions>
      </Card>

      <Card title="职位信息" style={{ marginBottom: 16 }}>
        {job ? (
          <Descriptions column={{ xs: 1, sm: 2 }} size="small">
            <Descriptions.Item label="职位名称">{job.title}</Descriptions.Item>
            <Descriptions.Item label="所属部门">{job.department || '-'}</Descriptions.Item>
            <Descriptions.Item label="工作地点">{job.location || '-'}</Descriptions.Item>
            <Descriptions.Item label="薪资范围">
              {`${(job.salaryMin / 1000).toFixed(0)}K-${(job.salaryMax / 1000).toFixed(0)}K`}
            </Descriptions.Item>
          </Descriptions>
        ) : (
          <Text type="secondary">加载失败</Text>
        )}
      </Card>

      <Card title="投递动态" style={{ marginBottom: 16 }}>
        <ApplicationTimeline items={timelineItems} />
      </Card>

      {application.interviewTime && (
        <Card title="面试安排" style={{ marginBottom: 16 }}>
          <Descriptions column={{ xs: 1, sm: 2 }} size="small">
            <Descriptions.Item label="面试时间">
              {dayjs(application.interviewTime).format('YYYY-MM-DD HH:mm')}
            </Descriptions.Item>
            <Descriptions.Item label="面试地点">
              {application.interviewLocation || '-'}
            </Descriptions.Item>
            <Descriptions.Item label="面试官">
              {application.interviewer || '-'}
            </Descriptions.Item>
            <Descriptions.Item label="备注">
              {application.interviewNotes || '-'}
            </Descriptions.Item>
          </Descriptions>
        </Card>
      )}

      {approvals.length > 0 && (
        <Card title="审批记录" style={{ marginBottom: 16 }}>
          {approvals.map((approval) => (
            <div key={approval.id} style={{ marginBottom: 12 }}>
              <Space>
                <Tag
                  color={
                    approval.status === 'APPROVED' ? 'green' :
                    approval.status === 'REJECTED' ? 'red' : 'gold'
                  }
                >
                  {approval.status === 'APPROVED' ? '已通过' :
                   approval.status === 'REJECTED' ? '已拒绝' : '待审批'}
                </Tag>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  {dayjs(approval.createdAt).format('YYYY-MM-DD HH:mm')}
                </Text>
              </Space>
              {approval.comment && (
                <div style={{ marginTop: 4 }}>
                  <Text type="secondary">{approval.comment}</Text>
                </div>
              )}
            </div>
          ))}
        </Card>
      )}

      {renderActions()}

      {application.offerSalary && (
        <Card title="Offer信息" style={{ marginTop: 16 }}>
          <Descriptions column={{ xs: 1, sm: 2 }} size="small">
            <Descriptions.Item label="Offer薪资">{application.offerSalary}</Descriptions.Item>
            <Descriptions.Item label="入职日期">
              {application.offerOnboardDate
                ? dayjs(application.offerOnboardDate).format('YYYY-MM-DD')
                : '-'}
            </Descriptions.Item>
          </Descriptions>
        </Card>
      )}

      <Modal
        title="标记为不合适"
        open={notSuitableOpen}
        onCancel={() => { setNotSuitableOpen(false); setNotSuitableReason(''); }}
        onOk={handleMarkNotSuitable}
        confirmLoading={actionLoading}
      >
        <Input.TextArea
          rows={3}
          placeholder="请输入不合适的原因"
          value={notSuitableReason}
          onChange={(e) => setNotSuitableReason(e.target.value)}
        />
      </Modal>

      {id && (
        <>
          <InterviewForm
            open={interviewOpen}
            onClose={() => setInterviewOpen(false)}
            onSubmit={async (data) => {
              setActionLoading(true);
              try {
                await applicationsApi.interviewInvite(id, data);
                message.success('面试邀约已发送');
                setInterviewOpen(false);
                fetchData();
              } catch {
                message.error('操作失败');
              } finally {
                setActionLoading(false);
              }
            }}
            loading={actionLoading}
          />
          <OfferForm
            open={offerOpen}
            onClose={() => setOfferOpen(false)}
            onSubmit={async (data) => {
              setActionLoading(true);
              try {
                await applicationsApi.sendOffer(id, {
                  salary: data.salary,
                  startDate: data.onboardDate,
                  benefits: data.benefits,
                });
                message.success('Offer已发送');
                setOfferOpen(false);
                fetchData();
              } catch {
                message.error('操作失败');
              } finally {
                setActionLoading(false);
              }
            }}
            loading={actionLoading}
          />
        </>
      )}
    </div>
  );
}
