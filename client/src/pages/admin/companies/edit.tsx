import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, Form, Input, Select, Button, Typography } from 'antd';
import { message } from '@/utils/message';
import { adminApi } from '@/services/admin';
import { companiesApi } from '@/services/companies';
import type { Company } from '@/types';
import Loading from '@/components/common/Loading';

const { Title } = Typography;
const { TextArea } = Input;

interface FormValues {
  name: string;
  logo: string;
  description: string;
  scale: string;
  industry: string;
  address: string;
  website: string;
}

const scaleOptions = [
  { label: '少于50人', value: '少于50人' },
  { label: '50-100人', value: '50-100人' },
  { label: '100-500人', value: '100-500人' },
  { label: '500-1000人', value: '500-1000人' },
  { label: '1000人以上', value: '1000人以上' },
];

export default function AdminCompanyEdit() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [form] = Form.useForm<FormValues>();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    companiesApi.getById(id)
      .then((res) => {
        const company: Company = res.data;
        form.setFieldsValue({
          name: company.name,
          logo: company.logo || '',
          description: company.description || '',
          scale: company.scale || '',
          industry: company.industry || '',
          address: company.address || '',
          website: company.website || '',
        });
      })
      .catch(() => message.error('加载企业信息失败'))
      .finally(() => setLoading(false));
  }, [id, form]);

  const handleSubmit = async (values: FormValues) => {
    if (!id) return;
    setSubmitting(true);
    try {
      await adminApi.updateCompany(id, values);
      message.success('企业信息更新成功');
      navigate('/admin/companies');
    } catch {
      message.error('更新失败');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <div style={{ maxWidth: 800 }}>
      <Title level={4} style={{ marginBottom: 24 }}>编辑企业</Title>
      <Card>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="name" label="企业名称" rules={[{ required: true, message: '请输入企业名称' }]}>
            <Input placeholder="请输入企业名称" />
          </Form.Item>

          <Form.Item name="logo" label="企业Logo">
            <Input placeholder="请输入Logo地址" />
          </Form.Item>

          <Form.Item name="description" label="企业简介">
            <TextArea rows={4} placeholder="请输入企业简介" />
          </Form.Item>

          <Form.Item name="industry" label="所属行业">
            <Input placeholder="请输入所属行业" />
          </Form.Item>

          <Form.Item name="scale" label="企业规模">
            <Select options={scaleOptions} placeholder="请选择企业规模" />
          </Form.Item>

          <Form.Item name="address" label="企业地址">
            <Input placeholder="请输入企业地址" />
          </Form.Item>

          <Form.Item name="website" label="企业网站">
            <Input placeholder="请输入企业网站" />
          </Form.Item>

          <Form.Item>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <Button onClick={() => navigate('/admin/companies')}>取消</Button>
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
