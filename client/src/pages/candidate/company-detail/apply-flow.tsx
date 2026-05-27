import { useState } from 'react';
import { message } from '@/utils/message';
import { useNavigate } from 'react-router-dom';
import { applicationsApi } from '@/services/applications';
import ResumeSelector from '@/components/business/ResumeSelector';

interface ApplyFlowProps {
  jobId: string;
  visible: boolean;
  onClose: () => void;
}

export default function ApplyFlow({ jobId, visible, onClose }: ApplyFlowProps) {
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSelectResume = async (resumeId: string) => {
    setSubmitting(true);
    try {
      await applicationsApi.submit({ jobId, resumeId });
      message.success('投递成功');
      onClose();
    } catch (err: unknown) {
      const error = err as { response?: { status?: number; data?: { message?: string } }; message?: string };
      if (error?.response?.status === 409) {
        message.warning('您已投递过该职位');
        onClose();
      } else {
        message.error(error?.response?.data?.message || '投递失败，请重试');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ResumeSelector
      visible={visible && !submitting}
      onClose={onClose}
      onSelect={handleSelectResume}
    />
  );
}
