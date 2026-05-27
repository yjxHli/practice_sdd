import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Card, Tag, Descriptions, Button, Space, Modal, Input, Timeline } from 'antd';
import {
  SendOutlined,
  EyeOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import { message } from '@/utils/message';
import dayjs from 'dayjs';
import { ApplicationStatus } from '@/types';
import type { Application, Company, Job, ApplicationTimeline } from '@/types';
import { applicationsApi } from '@/services/applications';
import { companiesApi } from '@/services/companies';
import { jobsApi } from '@/services/jobs';
import Loading from '@/components/common/Loading';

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

const statusIcons: Record<string, React.ReactNode> = {
  APPLIED: <SendOutlined />,
  VIEWED: <EyeOutlined />,
  INTERVIEW_INVITED: <ClockCircleOutlined />,
  INTERVIEW_PASSED: <CheckCircleOutlined />,
  OFFER_SENT: <SendOutlined />,
  OFFER_ACCEPTED: <CheckCircleOutlined />,
  OFFER_DECLINED: <CloseCircleOutlined />,
  NOT_SUITABLE: <CloseCircleOutlined />,
  WITHDRAWN: <ClockCircleOutlined />,
};

export default function ApplicationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [application, setApplication] = useState<Application | null>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [declineReason, setDeclineReason] = useState('');
  const [declineModalOpen, setDeclineModalOpen] = useState(false);

  const fetchDetail = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(false);
    try {
      const appRes = await applicationsApi.getById(id);
      setApplication(appRes.data);
      const [companyRes, jobRes] = await Promise.all([
        companiesApi.getById(appRes.data.companyId),
        jobsApi.getById(appRes.data.jobId),
      ]);
      setCompany(companyRes.data);
      setJob(jobRes.data);
    } catch {
      setError(true);
      message.error('加载申请详情失败');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  const handleWithdraw = async () => {
    if (!id) return;
    try {
      await applicationsApi.withdraw(id);
      message.success('已撤回投递');
      fetchDetail();
    } catch {
      message.error('撤回失败');
    }
  };

  const handleOfferAccept = async () => {
    if (!id) return;
    try {
      await applicationsApi.offerResponse(id, { accepted: true });
      message.success('已接受 Offer');
      fetchDetail();
    } catch {
      message.error('操作失败');
    }
  };

  const handleOfferDecline = async () => {
    if (!id) return;
    try {
      await applicationsApi.offerResponse(id, { accepted: false, reason: declineReason || undefined });
      message.success('已拒绝 Offer');
      setDeclineModalOpen(false);
      setDeclineReason('');
      fetchDetail();
    } catch {
      message.error('操作失败');
    }
  };

  if (loading) return <Loading />;
  if (error || !application || !job) {
    return (
      <div style={{ textAlign: 'center', padding: 48 }}>
        <span style={{ color: '#ff4d4f' }}>{error ? '加载失败，请稍后重试' : '申请不存在'}</span>
      </div>
    );
  }

  const buildTimeline = (app: Application): { label: string; time: string; color: string; icon: React.ReactNode }[] => {
    const items: { label: string; time: string; color: string; icon: React.ReactNode }[] = [
      {
        label: '投递简历',
        time: dayjs(app.createdAt).format('YYYY-MM-DD HH:mm:ss'),
        color: 'blue',
        icon: <SendOutlined />,
      },
    ];

    if (app.status === ApplicationStatus.VIEWED || app.status === ApplicationStatus.INTERVIEW_INVITED || app.status === ApplicationStatus.INTERVIEW_PASSED || app.status === ApplicationStatus.OFFER_SENT || app.status === ApplicationStatus.OFFER_ACCEPTED || app.status === ApplicationStatus.OFFER_DECLINED || app.status === ApplicationStatus.NOT_SUITABLE) {
      items.push({
        label: 'HR 已查看',
        time: dayjs(app.createdAt).add(1, 'day').format('YYYY-MM-DD HH:mm:ss'),
        color: 'blue',
        icon: <EyeOutlined />,
      });
    }

    if (app.interviewTime && (app.status === ApplicationStatus.INTERVIEW_INVITED || app.status === ApplicationStatus.INTERVIEW_PASSED || app.status === ApplicationStatus.OFFER_SENT || app.status === ApplicationStatus.OFFER_ACCEPTED || app.status === ApplicationStatus.OFFER_DECLINED)) {
      items.push({
        label: '面试邀请',
        time: dayjs(app.interviewTime).format('YYYY-MM-DD HH:mm:ss'),
        color: 'purple',
        icon: <ClockCircleOutlined />,
      });
    }

    if (app.status === ApplicationStatus.INTERVIEW_PASSED || app.status === ApplicationStatus.OFFER_SENT || app.status === ApplicationStatus.OFFER_ACCEPTED || app.status === ApplicationStatus.OFFER_DECLINED) {
      items.push({
        label: '面试通过',
        time: dayjs(app.createdAt).add(3, 'day').format('YYYY-MM-DD HH:mm:ss'),
        color: 'cyan',
        icon: <CheckCircleOutlined />,
      });
    }

    if (app.status === ApplicationStatus.OFFER_SENT || app.status === ApplicationStatus.OFFER_ACCEPTED || app.status === ApplicationStatus.OFFER_DECLINED) {
      items.push({
        label: '已发 Offer',
        time: dayjs(app.createdAt).add(5, 'day').format('YYYY-MM-DD HH:mm:ss'),
        color: 'gold',
        icon: <SendOutlined />,
      });
    }

    if (app.status === ApplicationStatus.OFFER_ACCEPTED) {
      items.push({
        label: '已接受 Offer',
        time: dayjs(app.createdAt).add(7, 'day').format('YYYY-MM-DD HH:mm:ss'),
        color: 'green',
        icon: <CheckCircleOutlined />,
      });
    }

    if (app.status === ApplicationStatus.OFFER_DECLINED) {
      items.push({
        label: '已拒绝 Offer',
        time: dayjs(app.createdAt).add(7, 'day').format('YYYY-MM-DD HH:mm:ss'),
        color: 'red',
        icon: <CloseCircleOutlined />,
      });
    }

    if (app.status === ApplicationStatus.NOT_SUITABLE) {
      items.push({
        label: '不合适',
        time: dayjs(app.createdAt).add(2, 'day').format('YYYY-MM-DD HH:mm:ss'),
        color: 'red',
        icon: <CloseCircleOutlined />,
      });
    }

    if (app.status === ApplicationStatus.WITHDRAWN) {
      items.push({
        label: '已撤回',
        time: dayjs(app.createdAt).add(1, 'day').format('YYYY-MM-DD HH:mm:ss'),
        color: 'default',
        icon: <ClockCircleOutlined />,
      });
    }

    return items;
  };

  const timelineItems = buildTimeline(application);

  return (
    <div style={{ padding: 24 }}>
      <Card title="投递详情" style={{ marginBottom: 24 }}>
        <Descriptions column={2} bordered size="small">
          <Descriptions.Item label="职位名称">{job.title}</Descriptions.Item>
          <Descriptions.Item label="公司名称">{company?.name || '未知企业'}</Descriptions.Item>
          <Descriptions.Item label="工作地点">{job.location}</Descriptions.Item>
          <Descriptions.Item label="部门">{job.department || '-'}</Descriptions.Item>
          <Descriptions.Item label="当前状态">
            <Tag color={statusColors[application.status]}>
              {statusLabels[application.status]}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="投递时间">
            {dayjs(application.createdAt).format('YYYY-MM-DD HH:mm:ss')}
          </Descriptions.Item>
        </Descriptions>

        {(application.status === ApplicationStatus.APPLIED ||
          application.status === ApplicationStatus.VIEWED) && (
          <div style={{ marginTop: 16 }}>
            <Button danger onClick={handleWithdraw}>
              撤回投递
            </Button>
          </div>
        )}
      </Card>

      {application.status === ApplicationStatus.INTERVIEW_INVITED && (
        <Card title="面试信息" style={{ marginBottom: 24 }}>
          <Descriptions column={2} bordered size="small">
            <Descriptions.Item label="面试时间">
              {application.interviewTime
                ? dayjs(application.interviewTime).format('YYYY-MM-DD HH:mm')
                : '-'}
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

      {application.status === ApplicationStatus.OFFER_SENT && (
        <Card title="Offer 信息" style={{ marginBottom: 24 }}>
          <Descriptions column={2} bordered size="small">
            <Descriptions.Item label="薪资">
              {application.offerSalary || '-'}
            </Descriptions.Item>
            <Descriptions.Item label="入职日期">
              {application.offerOnboardDate
                ? dayjs(application.offerOnboardDate).format('YYYY-MM-DD')
                : '-'}
            </Descriptions.Item>
          </Descriptions>
          <div style={{ marginTop: 16 }}>
            <Space>
              <Button type="primary" style={{ background: '#3b82f6' }} onClick={handleOfferAccept}>
                接受 Offer
              </Button>
              <Button danger onClick={() => setDeclineModalOpen(true)}>
                拒绝 Offer
              </Button>
            </Space>
          </div>
        </Card>
      )}

      {application.status === ApplicationStatus.NOT_SUITABLE && application.notSuitableReason && (
        <Card title="不合适原因" style={{ marginBottom: 24 }}>
          <p>{application.notSuitableReason}</p>
        </Card>
      )}

      <Card title="状态变更记录" style={{ marginBottom: 24 }}>
        {timelineItems.length > 0 ? (
          <Timeline
            items={timelineItems.map((item) => ({
              color: item.color,
              dot: item.icon,
              children: (
                <div>
                  <div style={{ fontWeight: 500 }}>{item.label}</div>
                  <div style={{ color: '#999', fontSize: 13 }}>{item.time}</div>
                </div>
              ),
            }))}
          />
        ) : (
          <p style={{ color: '#999' }}>暂无变更记录</p>
        )}
      </Card>

      <Modal
        title="拒绝 Offer"
        open={declineModalOpen}
        onCancel={() => setDeclineModalOpen(false)}
        onOk={handleOfferDecline}
        okText="确认拒绝"
        cancelText="取消"
      >
        <Input.TextArea
          placeholder="请输入拒绝原因（可选）"
          value={declineReason}
          onChange={(e) => setDeclineReason(e.target.value)}
          rows={3}
        />
      </Modal>
    </div>
  );
}
