import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Form, Input, InputNumber, Select, DatePicker, Button, Typography } from 'antd';
import { message } from '@/utils/message';
import dayjs from 'dayjs';
import { jobsApi } from '@/services/jobs';
import { useAuthStore } from '@/stores/authStore';
import { JobType } from '@/types';

const { Title } = Typography;
const { TextArea } = Input;

interface FormValues {
  title: string;
  department: string;
  location: string;
  type: JobType;
  salaryMin: number;
  salaryMax: number;
  description: string;
  requirements: string;
  headcount: number;
  deadline: dayjs.Dayjs | null;
}

const typeOptions = [
  { label: '全职', value: JobType.FULL_TIME },
  { label: '兼职', value: JobType.PART_TIME },
  { label: '实习', value: JobType.INTERNSHIP },
];

export default function HRJobCreate() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const [form] = Form.useForm<FormValues>();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (values: FormValues) => {
    if (values.salaryMin >= values.salaryMax) {
      message.error('最低薪资不能高于或等于最高薪资');
      return;
    }

    if (!user?.companyId) {
      message.error('未关联公司');
      return;
    }

    setSubmitting(true);
    try {
      await jobsApi.create({
        title: values.title,
        department: values.department || undefined,
        location: values.location,
        type: values.type,
        salaryMin: values.salaryMin,
        salaryMax: values.salaryMax,
        description: values.description,
        requirements: values.requirements || undefined,
        headcount: values.headcount || 1,
        deadline: values.deadline ? values.deadline.toISOString() : undefined,
      });
      message.success('职位发布成功');
      navigate('/hr/jobs');
    } catch {
      message.error('发布失败');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: 800 }}>
      <Title level={4} style={{ marginBottom: 24 }}>发布职位</Title>
      <Card>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{ headcount: 1, type: JobType.FULL_TIME }}
        >
          <Form.Item name="title" label="职位名称" rules={[{ required: true, message: '请输入职位名称' }]}>
            <Input placeholder="请输入职位名称" />
          </Form.Item>

          <Form.Item name="department" label="所属部门">
            <Input placeholder="请输入所属部门" />
          </Form.Item>

          <Form.Item name="location" label="工作地点" rules={[{ required: true, message: '请输入工作地点' }]}>
            <Input placeholder="请输入工作地点" />
          </Form.Item>

          <Form.Item name="type" label="工作类型" rules={[{ required: true, message: '请选择工作类型' }]}>
            <Select options={typeOptions} />
          </Form.Item>

          <Form.Item label="薪资范围" required style={{ marginBottom: 0 }}>
            <div style={{ display: 'flex', gap: 16 }}>
              <Form.Item name="salaryMin" rules={[{ required: true, message: '请输入最低薪资' }]}>
                <InputNumber
                  min={0}
                  step={1000}
                  placeholder="最低薪资"
                  style={{ width: '100%' }}
                  addonAfter="元"
                />
              </Form.Item>
              <Form.Item name="salaryMax" rules={[{ required: true, message: '请输入最高薪资' }]}>
                <InputNumber
                  min={0}
                  step={1000}
                  placeholder="最高薪资"
                  style={{ width: '100%' }}
                  addonAfter="元"
                />
              </Form.Item>
            </div>
          </Form.Item>

          <Form.Item name="description" label="职位描述" rules={[{ required: true, message: '请输入职位描述' }]}>
            <TextArea rows={4} placeholder="请输入职位描述" />
          </Form.Item>

          <Form.Item name="requirements" label="任职要求">
            <TextArea rows={4} placeholder="请输入任职要求" />
          </Form.Item>

          <Form.Item name="headcount" label="招聘人数">
            <InputNumber min={1} style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item name="deadline" label="截止日期">
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <Button onClick={() => navigate('/hr/jobs')}>取消</Button>
              <Button type="primary" htmlType="submit" loading={submitting}>
                发布
              </Button>
            </div>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}
