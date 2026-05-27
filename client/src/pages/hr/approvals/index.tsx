import { useCallback, useEffect, useState } from 'react';
import { Table, Tag, Button, Space, Typography, Modal, Input } from 'antd';
import { message } from '@/utils/message';
import dayjs from 'dayjs';
import { ApplicationStatus, ApprovalStatus } from '@/types';
import type { Application, InterviewApproval } from '@/types';
import { applicationsApi } from '@/services/applications';
import { approvalsApi } from '@/services/approvals';
import Loading from '@/components/common/Loading';
import Empty from '@/components/common/Empty';

const { Text } = Typography;

interface ApprovalRow {
  application: Application;
  approval: InterviewApproval | null;
  key: string;
}

export default function HRApprovals() {
  const [rows, setRows] = useState<ApprovalRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<InterviewApproval | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const pageSize = 10;

  const fetchApprovals = useCallback(async () => {
    setLoading(true);
    try {
      const [appRes, pendingRes] = await Promise.all([
        applicationsApi.getCompany({
          page,
          pageSize,
          status: ApplicationStatus.INTERVIEW_PASSED,
        }),
        approvalsApi.getPending({ page: 1, pageSize: 100 }),
      ]);

      const approvalMap = new Map(
        (pendingRes.data.items || []).map((a) => [a.applicationId, a]),
      );

      const approvalRows: ApprovalRow[] = appRes.data.items.map((app) => {
        return {
          application: app,
          approval: approvalMap.get(app.id) || null,
          key: app.id,
        };
      });

      setRows(approvalRows);
      setTotal(appRes.data.total);
    } catch {
      message.error('加载审批列表失败');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchApprovals();
  }, [fetchApprovals]);

  const handleApprove = async (row: ApprovalRow) => {
    if (!row.approval) return;
    setActionLoading(row.key);
    try {
      await approvalsApi.approve(row.approval.id);
      message.success('审批已通过');
      fetchApprovals();
    } catch {
      message.error('操作失败');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async () => {
    if (!rejectTarget) return;
    setActionLoading(rejectTarget.applicationId);
    try {
      await approvalsApi.reject(rejectTarget.id);
      message.success('已拒绝');
      setRejectTarget(null);
      setRejectReason('');
      fetchApprovals();
    } catch {
      message.error('操作失败');
    } finally {
      setActionLoading(null);
    }
  };

  const approvalStatusLabel = (status?: string) => {
    if (!status) return '无';
    switch (status) {
      case ApprovalStatus.PENDING: return '待审批';
      case ApprovalStatus.APPROVED: return '已通过';
      case ApprovalStatus.REJECTED: return '已拒绝';
      default: return status;
    }
  };

  const approvalStatusColor = (status?: string) => {
    if (!status) return 'default';
    switch (status) {
      case ApprovalStatus.PENDING: return 'processing';
      case ApprovalStatus.APPROVED: return 'green';
      case ApprovalStatus.REJECTED: return 'red';
      default: return 'default';
    }
  };

  const columns = [
    {
      title: '候选人',
      dataIndex: ['application', 'candidateId'],
      key: 'candidate',
      render: (id: string) => <Text>{id?.slice(0, 8) || '未知'}</Text>,
    },
    {
      title: '职位',
      dataIndex: ['application', 'jobId'],
      key: 'job',
      render: (id: string) => <Text>{id?.slice(0, 8) || '未知'}</Text>,
    },
    {
      title: '审批状态',
      key: 'approvalStatus',
      render: (_: unknown, record: ApprovalRow) => (
        <Tag color={approvalStatusColor(record.approval?.status)}>
          {approvalStatusLabel(record.approval?.status)}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: unknown, record: ApprovalRow) => (
        <Space>
          <Button
            type="primary"
            size="small"
            loading={actionLoading === record.key}
            onClick={(e) => {
              e.stopPropagation();
              handleApprove(record);
            }}
            disabled={!record.approval || record.approval.status !== ApprovalStatus.PENDING}
          >
            审批通过
          </Button>
          <Button
            danger
            size="small"
            loading={actionLoading === record.key}
            onClick={(e) => {
              e.stopPropagation();
              setRejectTarget(record.approval);
            }}
            disabled={!record.approval || record.approval.status !== ApprovalStatus.PENDING}
          >
            拒绝
          </Button>
        </Space>
      ),
    },
  ];

  if (loading && rows.length === 0) return <Loading />;

  return (
    <div style={{ padding: 24 }}>
      <Table
        rowKey="key"
        columns={columns}
        dataSource={rows}
        loading={loading}
        locale={{ emptyText: <Empty description="暂无待审批" /> }}
        pagination={{
          current: page,
          pageSize,
          total,
          onChange: (p) => setPage(p),
          showTotal: (t) => `共 ${t} 条`,
        }}
      />

      <Modal
        title="拒绝原因"
        open={!!rejectTarget}
        onCancel={() => {
          setRejectTarget(null);
          setRejectReason('');
        }}
        onOk={handleReject}
        okButtonProps={{ danger: true }}
      >
        <Input.TextArea
          placeholder="请输入拒绝原因"
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
          rows={3}
        />
      </Modal>
    </div>
  );
}
