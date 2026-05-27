import { useCallback, useEffect, useState } from 'react';
import { Card, Tag, Button, Space, Modal, Input } from 'antd';
import { message } from '@/utils/message';
import dayjs from 'dayjs';
import { ApplicationStatus } from '@/types';
import type { Application, Company } from '@/types';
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

export default function OffersPage() {
  const [offers, setOffers] = useState<Application[]>([]);
  const [companyMap, setCompanyMap] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [declineReason, setDeclineReason] = useState('');
  const [declineTargetId, setDeclineTargetId] = useState<string | null>(null);

  const fetchOffers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await applicationsApi.getMy();
      const offerApps = res.data.items.filter((a) =>
        [ApplicationStatus.OFFER_SENT, ApplicationStatus.OFFER_ACCEPTED, ApplicationStatus.OFFER_DECLINED].includes(a.status),
      );
      setOffers(offerApps);

      const companyIds = [...new Set(offerApps.map((a) => a.companyId))];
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
      setCompanyMap(newCompanyMap);
    } catch {
      message.error('加载 Offer 列表失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOffers();
  }, [fetchOffers]);

  const handleAccept = async (id: string) => {
    try {
      await applicationsApi.offerResponse(id, { accepted: true });
      message.success('已接受 Offer');
      fetchOffers();
    } catch {
      message.error('操作失败');
    }
  };

  const handleDecline = async () => {
    if (!declineTargetId) return;
    try {
      await applicationsApi.offerResponse(declineTargetId, {
        accepted: false,
        reason: declineReason || undefined,
      });
      message.success('已拒绝 Offer');
      setDeclineTargetId(null);
      setDeclineReason('');
      fetchOffers();
    } catch {
      message.error('操作失败');
    }
  };

  if (loading) return <Loading />;

  if (offers.length === 0) {
    return (
      <div style={{ padding: 24 }}>
        <Empty description="暂无 Offer" />
      </div>
    );
  }

  return (
    <div style={{ padding: 24 }}>
      <h2 style={{ marginBottom: 24 }}>我的 Offer</h2>
      <Space direction="vertical" size={16} style={{ width: '100%' }}>
        {offers.map((offer) => (
          <Card
            key={offer.id}
            title={companyMap[offer.companyId] || '未知企业'}
            extra={
              <Tag color={statusColors[offer.status]}>
                {statusLabels[offer.status]}
              </Tag>
            }
          >
            <p style={{ marginBottom: 8 }}>
              <strong>薪资：</strong>
              {offer.offerSalary || '-'}
            </p>
            <p style={{ marginBottom: 8 }}>
              <strong>入职日期：</strong>
              {offer.offerOnboardDate
                ? dayjs(offer.offerOnboardDate).format('YYYY-MM-DD')
                : '-'}
            </p>
            <p style={{ marginBottom: 16 }}>
              <strong>投递时间：</strong>
              {dayjs(offer.createdAt).format('YYYY-MM-DD HH:mm')}
            </p>

            {offer.status === ApplicationStatus.OFFER_SENT && (
              <Space>
                <Button
                  type="primary"
                  style={{ background: '#3b82f6' }}
                  onClick={() => handleAccept(offer.id)}
                >
                  接受
                </Button>
                <Button
                  danger
                  onClick={() => setDeclineTargetId(offer.id)}
                >
                  拒绝
                </Button>
              </Space>
            )}
          </Card>
        ))}
      </Space>

      <Modal
        title="拒绝 Offer"
        open={!!declineTargetId}
        onCancel={() => {
          setDeclineTargetId(null);
          setDeclineReason('');
        }}
        onOk={handleDecline}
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
