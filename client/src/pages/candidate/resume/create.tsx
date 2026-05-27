import { useState } from 'react';
import { Card, Form, Input, Button, Typography, Select, DatePicker, Space, Divider } from 'antd';
import { message } from '@/utils/message';
import { PlusOutlined, MinusCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { resumesApi } from '@/services/resumes';

const { Title } = Typography;
const { TextArea } = Input;

interface ProjectEntry {
  name: string;
  role: string;
  description: string;
  techStack: string;
}

type DayjsInput = string | number | dayjs.Dayjs | Date | undefined;

interface CreateResumeForm {
  name: string;
  basicInfo: {
    name: string;
    phone: string;
    email: string;
    gender: string;
    birthday: DayjsInput;
  };
  jobIntention: {
    expectedSalary: string;
    positionType: string;
    location: string;
  };
  educations: {
    school: string;
    degree: string;
    major: string;
    startDate: DayjsInput;
    endDate: DayjsInput;
  }[];
  workExperiences: {
    company: string;
    position: string;
    description: string;
    startDate: DayjsInput;
    endDate: DayjsInput;
  }[];
  projects: ProjectEntry[];
  skills: string[];
}

const degreeOptions = [
  { label: '高中', value: '高中' },
  { label: '大专', value: '大专' },
  { label: '本科', value: '本科' },
  { label: '硕士', value: '硕士' },
  { label: '博士', value: '博士' },
];

const genderOptions = [
  { label: '男', value: '男' },
  { label: '女', value: '女' },
];

export default function ResumeCreatePage() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [form] = Form.useForm<CreateResumeForm>();

  const handleSubmit = async (values: CreateResumeForm) => {
    const data = {
      ...values,
      basicInfo: {
        ...values.basicInfo,
        birthday: values.basicInfo.birthday
          ? dayjs(values.basicInfo.birthday).format('YYYY-MM-DD')
          : undefined,
      },
      educations: values.educations?.map((e) => ({
        ...e,
        startDate: e.startDate ? dayjs(e.startDate).format('YYYY-MM') : undefined,
        endDate: e.endDate ? dayjs(e.endDate).format('YYYY-MM') : undefined,
      })) || [],
      workExperiences: values.workExperiences?.map((w) => ({
        ...w,
        startDate: w.startDate ? dayjs(w.startDate).format('YYYY-MM') : undefined,
        endDate: w.endDate ? dayjs(w.endDate).format('YYYY-MM') : undefined,
      })) || [],
      projects: values.projects || [],
      skills: values.skills || [],
    };
    setLoading(true);
    try {
      await resumesApi.create(data);
      message.success('简历创建成功');
      navigate('/resumes');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } }; message?: string };
      message.error(error?.response?.data?.message || '创建失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: 24 }}>
      <Card style={{ borderRadius: 12 }}>
        <Title level={4} style={{ marginBottom: 24 }}>
          创建简历
        </Title>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            educations: [{}],
            workExperiences: [{}],
            projects: [{}],
            skills: [],
          }}
        >
          <Form.Item
            name="name"
            label="简历名称"
            rules={[{ required: true, message: '请输入简历名称' }]}
          >
            <Input placeholder="如：求职简历-张三" />
          </Form.Item>

          <Divider orientation="left">基本信息</Divider>
          <Form.Item
            name={['basicInfo', 'name']}
            label="姓名"
            rules={[{ required: true, message: '请输入姓名' }]}
          >
            <Input placeholder="姓名" />
          </Form.Item>
          <Form.Item
            name={['basicInfo', 'phone']}
            label="手机号"
            rules={[
              { required: true, message: '请输入手机号' },
              { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号' },
            ]}
          >
            <Input placeholder="手机号" />
          </Form.Item>
          <Form.Item
            name={['basicInfo', 'email']}
            label="邮箱"
            rules={[{ type: 'email', message: '请输入正确的邮箱' }]}
          >
            <Input placeholder="邮箱" />
          </Form.Item>
          <Space size={16}>
            <Form.Item name={['basicInfo', 'gender']} label="性别">
              <Select placeholder="选择性别" options={genderOptions} style={{ width: 120 }} />
            </Form.Item>
            <Form.Item name={['basicInfo', 'birthday']} label="出生日期">
              <DatePicker placeholder="选择日期" />
            </Form.Item>
          </Space>

          <Divider orientation="left">求职意向</Divider>
          <Form.Item name={['jobIntention', 'positionType']} label="期望职位">
            <Input placeholder="如：前端开发工程师" />
          </Form.Item>
          <Space size={16}>
            <Form.Item name={['jobIntention', 'expectedSalary']} label="期望薪资">
              <Input placeholder="如：15k-20k" style={{ width: 200 }} />
            </Form.Item>
            <Form.Item name={['jobIntention', 'location']} label="期望城市">
              <Input placeholder="如：北京" style={{ width: 200 }} />
            </Form.Item>
          </Space>

          <Divider orientation="left">教育经历</Divider>
          <Form.List name="educations">
            {(fields, { add, remove }) => (
              <>
                {fields.map(({ key, name, ...restField }) => (
                  <Card
                    key={key}
                    size="small"
                    style={{ marginBottom: 12, borderRadius: 8 }}
                    extra={
                      fields.length > 1 && (
                        <MinusCircleOutlined onClick={() => remove(name)} style={{ color: '#ff4d4f' }} />
                      )
                    }
                  >
                    <Form.Item {...restField} name={[name, 'school']} label="学校" rules={[{ required: true, message: '请输入学校' }]}>
                      <Input placeholder="学校名称" />
                    </Form.Item>
                    <Space size={16}>
                      <Form.Item {...restField} name={[name, 'degree']} label="学历">
                        <Select placeholder="选择学历" options={degreeOptions} style={{ width: 140 }} />
                      </Form.Item>
                      <Form.Item {...restField} name={[name, 'major']} label="专业">
                        <Input placeholder="专业" style={{ width: 200 }} />
                      </Form.Item>
                    </Space>
                    <Space size={16}>
                      <Form.Item {...restField} name={[name, 'startDate']} label="开始时间">
                        <DatePicker picker="month" placeholder="开始月份" />
                      </Form.Item>
                      <Form.Item {...restField} name={[name, 'endDate']} label="结束时间">
                        <DatePicker picker="month" placeholder="结束月份" />
                      </Form.Item>
                    </Space>
                  </Card>
                ))}
                <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>
                  添加教育经历
                </Button>
              </>
            )}
          </Form.List>

          <Divider orientation="left" style={{ marginTop: 24 }}>工作经历</Divider>
          <Form.List name="workExperiences">
            {(fields, { add, remove }) => (
              <>
                {fields.map(({ key, name, ...restField }) => (
                  <Card
                    key={key}
                    size="small"
                    style={{ marginBottom: 12, borderRadius: 8 }}
                    extra={
                      fields.length > 1 && (
                        <MinusCircleOutlined onClick={() => remove(name)} style={{ color: '#ff4d4f' }} />
                      )
                    }
                  >
                    <Form.Item {...restField} name={[name, 'company']} label="公司">
                      <Input placeholder="公司名称" />
                    </Form.Item>
                    <Form.Item {...restField} name={[name, 'position']} label="职位">
                      <Input placeholder="职位名称" />
                    </Form.Item>
                    <Form.Item {...restField} name={[name, 'description']} label="工作描述">
                      <TextArea rows={2} placeholder="描述工作内容" />
                    </Form.Item>
                    <Space size={16}>
                      <Form.Item {...restField} name={[name, 'startDate']} label="开始时间">
                        <DatePicker picker="month" placeholder="开始月份" />
                      </Form.Item>
                      <Form.Item {...restField} name={[name, 'endDate']} label="结束时间">
                        <DatePicker picker="month" placeholder="结束月份" />
                      </Form.Item>
                    </Space>
                  </Card>
                ))}
                <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>
                  添加工作经历
                </Button>
              </>
            )}
          </Form.List>

          <Divider orientation="left" style={{ marginTop: 24 }}>项目经历</Divider>
          <Form.List name="projects">
            {(fields, { add, remove }) => (
              <>
                {fields.map(({ key, name, ...restField }) => (
                  <Card
                    key={key}
                    size="small"
                    style={{ marginBottom: 12, borderRadius: 8 }}
                    extra={
                      fields.length > 1 && (
                        <MinusCircleOutlined onClick={() => remove(name)} style={{ color: '#ff4d4f' }} />
                      )
                    }
                  >
                    <Form.Item {...restField} name={[name, 'name']} label="项目名称">
                      <Input placeholder="项目名称" />
                    </Form.Item>
                    <Form.Item {...restField} name={[name, 'role']} label="担任角色">
                      <Input placeholder="项目角色" />
                    </Form.Item>
                    <Form.Item {...restField} name={[name, 'description']} label="项目描述">
                      <TextArea rows={2} placeholder="描述项目内容" />
                    </Form.Item>
                    <Form.Item {...restField} name={[name, 'techStack']} label="技术栈">
                      <Input placeholder="如：React, Node.js, MongoDB" />
                    </Form.Item>
                  </Card>
                ))}
                <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>
                  添加项目经历
                </Button>
              </>
            )}
          </Form.List>

          <Divider orientation="left" style={{ marginTop: 24 }}>技能标签</Divider>
          <Form.Item name="skills">
            <Select mode="tags" placeholder="输入技能后按回车添加" style={{ width: '100%' }} />
          </Form.Item>

          <Divider />
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading} size="large">
                创建简历
              </Button>
              <Button size="large" onClick={() => navigate('/resumes')}>
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}
