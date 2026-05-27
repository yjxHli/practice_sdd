import { Modal, Form, DatePicker, Input, Button } from 'antd';
import dayjs from 'dayjs';

const { TextArea } = Input;

interface InterviewFormValues {
  interviewTime: string;
  location: string;
  interviewer?: string;
  notes?: string;
}

interface InterviewFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: InterviewFormValues) => void;
  loading?: boolean;
}

export default function InterviewForm({
  open,
  onClose,
  onSubmit,
  loading = false,
}: InterviewFormProps) {
  const [form] = Form.useForm<InterviewFormValues>();

  const handleSubmit = () => {
    form.validateFields().then((values) => {
      onSubmit({
        ...values,
        interviewTime: dayjs(values.interviewTime).toISOString(),
      });
      form.resetFields();
    });
  };

  const handleCancel = () => {
    form.resetFields();
    onClose();
  };

  return (
    <Modal
      title="面试邀请"
      open={open}
      onCancel={handleCancel}
      footer={
        <SpaceWrapper>
          <Button onClick={handleCancel}>取消</Button>
          <Button type="primary" loading={loading} onClick={handleSubmit}>
            发送邀请
          </Button>
        </SpaceWrapper>
      }
    >
      <Form form={form} layout="vertical">
        <Form.Item
          name="interviewTime"
          label="面试时间"
          rules={[{ required: true, message: '请选择面试时间' }]}
        >
          <DatePicker showTime style={{ width: '100%' }} />
        </Form.Item>

        <Form.Item
          name="location"
          label="面试地点"
          rules={[{ required: true, message: '请输入面试地点' }]}
        >
          <Input placeholder="例如: 公司会议室" />
        </Form.Item>

        <Form.Item name="interviewer" label="面试官">
          <Input placeholder="面试官姓名(选填)" />
        </Form.Item>

        <Form.Item name="notes" label="备注">
          <TextArea rows={3} placeholder="面试备注信息(选填)" />
        </Form.Item>
      </Form>
    </Modal>
  );
}

function SpaceWrapper({ children }: { children: React.ReactNode }) {
  return <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>{children}</div>;
}
