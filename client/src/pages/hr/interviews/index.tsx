import { useCallback, useEffect, useState } from 'react';
import { Table, Tag, Typography } from 'antd';
import { message } from '@/utils/message';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { ApplicationStatus } from '@/types';
import type { Application } from '@/types';
import { applicationsApi } from '@/services/applications';
import { jobsApi } from '@/services/jobs';
import Loading from '@/components/common/Loading';
import Empty from '@/components/common/Empty';

const { Text } = Typography;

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
  OFFER_SENT: 'Offer已发',
  OFFER_ACCEPTED: '已接受',
  OFFER_DECLINED: '已拒绝',
  NOT_SUITABLE: '不合适',
  WITHDRAWN: '已撤回',
};

export default function HRInterviews() {
  const navigate = useNavigate();
  const [applications, setApplications] = useState<Application[]>([]);
  const [jobMap, setJobMap] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const pageSize = 10;

  const fetchInterviews = useCallback(async () => {
    setLoading(true);
    try {
      const res = await applicationsApi.getCompany({
        page,
        pageSize,
        status: ApplicationStatus.INTERVIEW_INVITED,
      });
      setApplications(res.data.items);
      setTotal(res.data.total);

      const jobIds = [...new Set(res.data.items.map((a) => a.jobId))];
      const newJobMap: Record<string, string> = {};
      await Promise.all(
        jobIds.map(async (id) => {
          try {
            const jobRes = await jobsApi.getById(id);
            newJobMap[id] = jobRes.data.title;
          } catch {
            newJobMap[id] = id.slice(0, 8);
          }
        }),
      );
      setJobMap((prev) => ({ ...prev, ...newJobMap }));
    } catch {
      message.error('加载面试列表失败');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchInterviews();
  }, [fetchInterviews]);

  const columns = [
    {
      title: '候选人',
      dataIndex: 'candidateId',
      key: 'candidate',
      render: (id: string) => <Text>{id?.slice(0, 8) || '未知'}</Text>,
    },
    {
      title: '职位',
      dataIndex: 'jobId',
      key: 'job',
      render: (id: string) => <Text>{jobMap[id] || id?.slice(0, 8) || '未知'}</Text>,
    },
    {
      title: '面试时间',
      dataIndex: 'interviewTime',
      key: 'interviewTime',
      render: (v: string) => (v ? dayjs(v).format('YYYY-MM-DD HH:mm') : '-'),
    },
    {
      title: '面试地点',
      dataIndex: 'interviewLocation',
      key: 'interviewLocation',
      render: (v: string) => v || '-',
    },
    {
      title: '面试官',
      dataIndex: 'interviewer',
      key: 'interviewer',
      render: (v: string) => v || '-',
    },
  ];

  if (loading && applications.length === 0) return <Loading />;

  return (
    <div style={{ padding: 24 }}>
      <Table
        rowKey="id"
        columns={columns}
        dataSource={applications}
        loading={loading}
        locale={{ emptyText: <Empty description="暂无需面试安排" /> }}
        pagination={{
          current: page,
          pageSize,
          total,
          onChange: (p) => setPage(p),
          showTotal: (t) => `共 ${t} 条`,
        }}
        onRow={(record) => ({
          onClick: () => navigate(`/hr/applications/${record.id}`),
          style: { cursor: 'pointer' },
        })}
      />
    </div>
  );
}
