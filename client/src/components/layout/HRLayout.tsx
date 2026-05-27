import React, { useState } from 'react';
import { Layout, Menu, Button, Dropdown } from 'antd';
import {
  DashboardOutlined,
  BankOutlined,
  FileTextOutlined,
  FileSearchOutlined,
  CalendarOutlined,
  AuditOutlined,
  GiftOutlined,
  MessageOutlined,
  LogoutOutlined,
  KeyOutlined,
  UserOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from '@ant-design/icons';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';

const { Sider, Header, Content } = Layout;

const menuItems = [
  { key: '/hr/dashboard', icon: <DashboardOutlined />, label: '工作台' },
  { key: '/hr/company', icon: <BankOutlined />, label: '公司信息' },
  { key: '/hr/jobs', icon: <FileTextOutlined />, label: '职位管理' },
  { key: '/hr/applications', icon: <FileSearchOutlined />, label: '投递管理' },
  { key: '/hr/interviews', icon: <CalendarOutlined />, label: '面试管理' },
  { key: '/hr/approvals', icon: <AuditOutlined />, label: '审批管理' },
  { key: '/hr/offers', icon: <GiftOutlined />, label: 'Offer管理' },
  { key: '/hr/messages', icon: <MessageOutlined />, label: '消息' },
];

export default function HRLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const handleMenuClick = (info: { key: string }) => {
    navigate(info.key);
  };

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    navigate('/login');
  };

  const userMenuItems = [
    {
      key: 'password',
      icon: <KeyOutlined />,
      label: '修改密码',
      onClick: () => navigate('/hr/settings/password'),
    },
    { type: 'divider' as const },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: handleLogout,
    },
  ];

  const selectedKey =
    menuItems.find((item) => location.pathname.startsWith(item.key))?.key || '/hr/dashboard';

  const openKeys = ['/hr'];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        breakpoint="lg"
        style={{ background: '#fff' }}
      >
        <div
          style={{
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: collapsed ? 16 : 18,
            fontWeight: 700,
            color: '#3b82f6',
            borderBottom: '1px solid #f0f0f0',
          }}
        >
          {collapsed ? '招聘' : '招聘管理系统'}
        </div>
        <Menu
          mode="inline"
          selectedKeys={[selectedKey]}
          defaultOpenKeys={openKeys}
          items={menuItems}
          onClick={handleMenuClick}
          style={{ borderRight: 0 }}
        />
      </Sider>
      <Layout>
        <Header
          style={{
            padding: '0 24px',
            background: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid #f0f0f0',
          }}
        >
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ color: '#666' }}>HR 工作台</span>
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <Button type="text" icon={<UserOutlined />} />
            </Dropdown>
          </div>
        </Header>
        <Content style={{ margin: 24, background: '#f5f5f5' }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
