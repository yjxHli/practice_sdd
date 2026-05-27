import React, { useState } from 'react';
import { Layout, Menu, Button, Dropdown, Badge, Drawer } from 'antd';
import {
  MenuOutlined,
  LogoutOutlined,
  KeyOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';

const { Header, Content } = Layout;

const menuItems = [
  { key: '/companies', label: '企业列表' },
  { key: '/applications', label: '我的投递' },
  { key: '/resumes', label: '简历管理' },
  { key: '/messages', label: '消息' },
];

export default function CandidateLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleMenuClick = (info: { key: string }) => {
    navigate(info.key);
    setDrawerOpen(false);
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
      onClick: () => navigate('/settings/password'),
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
    menuItems.find((item) => location.pathname.startsWith(item.key))?.key || '/companies';

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 24px',
          background: '#fff',
          borderBottom: '1px solid #f0f0f0',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <div
            style={{ fontSize: 18, fontWeight: 700, color: '#3b82f6', cursor: 'pointer' }}
            onClick={() => navigate('/companies')}
          >
            招聘系统
          </div>
          <Menu
            mode="horizontal"
            selectedKeys={[selectedKey]}
            items={menuItems}
            onClick={handleMenuClick}
            style={{ border: 'none', flex: 1 }}
            className="desktop-menu"
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
            <Button type="text" icon={<UserOutlined />} />
          </Dropdown>
          <Button
            type="text"
            icon={<MenuOutlined />}
            onClick={() => setDrawerOpen(true)}
            className="mobile-menu-btn"
          />
        </div>
      </Header>

      <Content style={{ background: '#f5f5f5' }}>
        <Outlet />
      </Content>

      <Drawer
        title="导航菜单"
        placement="right"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        className="mobile-drawer"
      >
        <Menu
          mode="vertical"
          selectedKeys={[selectedKey]}
          items={menuItems}
          onClick={handleMenuClick}
          style={{ border: 'none' }}
        />
      </Drawer>
    </Layout>
  );
}
