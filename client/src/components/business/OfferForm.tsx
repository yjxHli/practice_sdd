import { Modal, Form, DatePicker, Input, Button } from 'antd';
import dayjs from 'dayjs';

const { TextArea } = Input;

interface OfferFormValues {
  salary: string;
  onboardDate: string;
  benefits?: string;
}

interface OfferFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: OfferFormValues) => void;
  loading?: boolean;
}

export default function OfferForm({
  open,
  onClose,
  onSubmit,
  loading = false,
}: OfferFormProps) {
  const [form] = Form.useForm<OfferFormValues>();

  const handleSubmit = () => {
    form.validateFields().then((values) => {
      onSubmit({
        ...values,
        onboardDate: dayjs(values.onboardDate).format('YYYY-MM-DD'),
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
      title="发送Offer"
      open={open}
      onCancel={handleCancel}
      footer={
        <SpaceWrapper>
          <Button onClick={handleCancel}>取消</Button>
          <Button type="primary" loading={loading} onClick={handleSubmit}>
            发送Offer
          </Button>
        </SpaceWrapper>
      }
    >
      <Form form={form} layout="vertical">
        <Form.Item
          name="salary"
          label="薪资"
          rules={[{ required: true, message: '请输入薪资' }]}
        >
          <Input placeholder="例如: 15K-20K" />
        </Form.Item>

        <Form.Item
          name="onboardDate"
          label="入职日期"
          rules={[{ required: true, message: '请选择入职日期' }]}
        >
          <DatePicker style={{ width: '100%' }} />
        </Form.Item>

        <Form.Item name="benefits" label="福利待遇">
          <TextArea rows={3} placeholder="福利待遇描述(选填)" />
        </Form.Item>
      </Form>
    </Modal>
  );
}

function SpaceWrapper({ children }: { children: React.ReactNode }) {
  return <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>{children}</div>;
}
