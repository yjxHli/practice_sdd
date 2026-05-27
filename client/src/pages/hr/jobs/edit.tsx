import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, Form, Input, InputNumber, Select, DatePicker, Button, Typography, Result } from 'antd';
import { message } from '@/utils/message';
import dayjs from 'dayjs';
import { jobsApi } from '@/services/jobs';
import { useAuthStore } from '@/stores/authStore';
import { JobType } from '@/types';
import Loading from '@/components/common/Loading';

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

export default function HRJobEdit() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const user = useAuthStore((s) => s.user);
  const [form] = Form.useForm<FormValues>();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [forbidden, setForbidden] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    jobsApi.getById(id)
      .then((res) => {
        const job = res.data;
        if (job.companyId !== user?.companyId) {
          setForbidden(true);
          return;
        }
        form.setFieldsValue({
          title: job.title,
          department: job.department,
          location: job.location,
          type: job.type,
          salaryMin: job.salaryMin,
          salaryMax: job.salaryMax,
          description: job.description,
          requirements: job.requirements,
          headcount: job.headcount,
          deadline: job.deadline ? dayjs(job.deadline) : null,
        });
      })
      .catch(() => message.error('加载职位信息失败'))
      .finally(() => setLoading(false));
  }, [id, user?.companyId, form]);

  const handleSubmit = async (values: FormValues) => {
    if (values.salaryMin >= values.salaryMax) {
      message.error('最低薪资不能高于或等于最高薪资');
      return;
    }
    if (!id) return;

    setSubmitting(true);
    try {
      await jobsApi.update(id, {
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
      message.success('职位更新成功');
      navigate('/hr/jobs');
    } catch {
      message.error('更新失败');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loading />;
  if (forbidden) {
    return <Result status="403" title="无权限" subTitle="该职位不属于您的公司" />;
  }

  return (
    <div style={{ maxWidth: 800 }}>
      <Title level={4} style={{ marginBottom: 24 }}>编辑职位</Title>
      <Card>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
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
                保存
              </Button>
            </div>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}
