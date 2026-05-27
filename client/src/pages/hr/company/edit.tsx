import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Form, Input, Button, Typography } from 'antd';
import { message } from '@/utils/message';
import { companiesApi } from '@/services/companies';
import type { Company } from '@/types';
import Loading from '@/components/common/Loading';

const { Title } = Typography;
const { TextArea } = Input;

interface FormValues {
  name: string;
  description: string;
  logo: string;
  scale: string;
  industry: string;
  address: string;
  website: string;
}

export default function HRCompanyEdit() {
  const navigate = useNavigate();
  const [form] = Form.useForm<FormValues>();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [companyId, setCompanyId] = useState<string>('');

  useEffect(() => {
    companiesApi.getMine()
      .then((res) => {
        const company: Company = res.data;
        setCompanyId(company.id);
        form.setFieldsValue({
          name: company.name,
          description: company.description,
          logo: company.logo || '',
          scale: company.scale || '',
          industry: company.industry || '',
          address: company.address,
          website: company.website || '',
        });
      })
      .catch(() => message.error('加载公司信息失败'))
      .finally(() => setLoading(false));
  }, [form]);

  const handleSubmit = async (values: FormValues) => {
    setSubmitting(true);
    try {
      await companiesApi.update(companyId, values);
      message.success('公司信息更新成功');
      navigate('/hr/company');
    } catch {
      message.error('更新失败');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <div style={{ maxWidth: 800 }}>
      <Title level={4} style={{ marginBottom: 24 }}>编辑公司信息</Title>
      <Card>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="name" label="公司名称" rules={[{ required: true, message: '请输入公司名称' }]}>
            <Input placeholder="请输入公司名称" />
          </Form.Item>

          <Form.Item name="logo" label="公司Logo">
            <Input placeholder="请输入Logo地址" />
          </Form.Item>

          <Form.Item name="description" label="公司简介">
            <TextArea rows={4} placeholder="请输入公司简介" />
          </Form.Item>

          <Form.Item name="industry" label="所属行业">
            <Input placeholder="请输入所属行业" />
          </Form.Item>

          <Form.Item name="scale" label="公司规模">
            <Input placeholder="例如：100-500人" />
          </Form.Item>

          <Form.Item name="address" label="公司地址">
            <Input placeholder="请输入公司地址" />
          </Form.Item>

          <Form.Item name="website" label="公司网站">
            <Input placeholder="请输入公司网站" />
          </Form.Item>

          <Form.Item>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <Button onClick={() => navigate('/hr/company')}>取消</Button>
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
