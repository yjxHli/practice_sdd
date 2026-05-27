import { Result, Button, Space, Typography } from 'antd';
import { ExclamationCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';

const { Title, Text } = Typography;

export default function CompanyDisabled() {
  const navigate = useNavigate();
  const logout = useAuthStore((s) => s.logout);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        background: '#f5f5f5',
      }}
    >
      <div style={{ textAlign: 'center', maxWidth: 480 }}>
        <ExclamationCircleOutlined
          style={{ fontSize: 80, color: '#faad14', marginBottom: 24 }}
        />
        <Title level={2} style={{ marginBottom: 8 }}>
          企业账号已禁用
        </Title>
        <Text type="secondary" style={{ display: 'block', marginBottom: 32, fontSize: 15 }}>
          您的企业已被管理员禁用，请联系管理员了解详情。
        </Text>
        <Space size="middle">
          <Button type="primary" onClick={() => navigate('/hr/settings/password')}>
            修改密码
          </Button>
          <Button onClick={handleLogout}>退出登录</Button>
        </Space>
      </div>
    </div>
  );
}
