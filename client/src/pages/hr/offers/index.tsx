import { useCallback, useEffect, useState } from 'react';
import { Table, Tag, Typography, Tooltip } from 'antd';
import { message } from '@/utils/message';
import dayjs from 'dayjs';
import { ApplicationStatus } from '@/types';
import type { Application } from '@/types';
import { applicationsApi } from '@/services/applications';
import Loading from '@/components/common/Loading';
import Empty from '@/components/common/Empty';

const { Text } = Typography;

const statusColors: Record<string, string> = {
  APPLIED: 'blue', VIEWED: 'processing', INTERVIEW_INVITED: 'purple',
  INTERVIEW_PASSED: 'cyan', OFFER_SENT: 'gold', OFFER_ACCEPTED: 'green',
  OFFER_DECLINED: 'red', NOT_SUITABLE: 'red', WITHDRAWN: 'default',
};

const statusLabels: Record<string, string> = {
  APPLIED: '已投递',
  VIEWED: '已查看',
  INTERVIEW_INVITED: '面试邀约',
  INTERVIEW_PASSED: '面试通过',
  OFFER_SENT: 'Offer已发',
  OFFER_ACCEPTED: '已接受',
  OFFER_DECLINED: '已拒绝',
  NOT_SUITABLE: '不合适',
  WITHDRAWN: '已撤回',
};

export default function HROffers() {
  const [offers, setOffers] = useState<Application[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const pageSize = 10;

  const fetchOffers = useCallback(async () => {
    setLoading(true);
    try {
      const [sentRes, acceptedRes, declinedRes] = await Promise.all([
        applicationsApi.getCompany({ page, pageSize, status: ApplicationStatus.OFFER_SENT }),
        applicationsApi.getCompany({ page, pageSize, status: ApplicationStatus.OFFER_ACCEPTED }),
        applicationsApi.getCompany({ page, pageSize, status: ApplicationStatus.OFFER_DECLINED }),
      ]);
      const allOffers = [
        ...(sentRes.data.items || []),
        ...(acceptedRes.data.items || []),
        ...(declinedRes.data.items || []),
      ];
      setOffers(allOffers);
      setTotal(allOffers.length);
    } catch {
      message.error('加载 Offer 列表失败');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchOffers();
  }, [fetchOffers]);

  const columns = [
    {
      title: '候选人',
      dataIndex: 'candidateId',
      key: 'candidateId',
      render: (id: string) => <Text>{id?.slice(0, 8) || '未知'}</Text>,
    },
    {
      title: '职位',
      dataIndex: 'jobId',
      key: 'jobId',
      render: (id: string) => <Text>{id?.slice(0, 8) || '未知'}</Text>,
    },
    {
      title: '薪资',
      dataIndex: 'offerSalary',
      key: 'offerSalary',
      render: (v: number) => v != null ? String(v) : '-',
    },
    {
      title: '发送时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (v: string) => dayjs(v).format('YYYY-MM-DD HH:mm'),
    },
    {
      title: '回复时间',
      dataIndex: 'offerOnboardDate',
      key: 'offerOnboardDate',
      render: (v: string, record: Application) => {
        if (record.status === ApplicationStatus.OFFER_ACCEPTED && v) {
          return dayjs(v).format('YYYY-MM-DD');
        }
        return '-';
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string, record: Application) => {
        const tag = (
          <Tag color={statusColors[status] || 'default'}>
            {statusLabels[status] || status}
          </Tag>
        );
        if (status === ApplicationStatus.OFFER_DECLINED && record.notSuitableReason) {
          return (
            <Tooltip title={record.notSuitableReason}>
              {tag}
            </Tooltip>
          );
        }
        return tag;
      },
    },
  ];

  if (loading && offers.length === 0) return <Loading />;

  return (
    <div style={{ padding: 24 }}>
      <Table
        rowKey="id"
        columns={columns}
        dataSource={offers}
        loading={loading}
        locale={{ emptyText: <Empty description="暂无 Offer" /> }}
        pagination={
          offers.length > pageSize
            ? {
                current: page,
                pageSize,
                total,
                onChange: (p) => setPage(p),
                showTotal: (t) => `共 ${t} 条`,
              }
            : false
        }
      />
    </div>
  );
}
