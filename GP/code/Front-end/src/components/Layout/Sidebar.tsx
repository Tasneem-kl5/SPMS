import React from 'react';
import { Layout, Menu } from 'antd';
import {
  DashboardOutlined,
  CarOutlined,
  UnorderedListOutlined,
  DollarOutlined,
  ScanOutlined,
  HistoryOutlined,
  UserOutlined,
  EnvironmentOutlined,
  BarChartOutlined,
  WarningOutlined,
  FileTextOutlined,
} from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useUIStore } from '@/store/uiStore';
import { ROUTES } from '@/utils/constants';
import { UserRole } from '@/types/common.types';

const { Sider } = Layout;

const Sidebar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isStudent, isAttendant, isAdmin } = useAuth();
  const { sidebarCollapsed, toggleSidebar } = useUIStore();

  // Student menu items
  const studentMenuItems = [
    {
      key: ROUTES.STUDENT_DASHBOARD,
      icon: <DashboardOutlined />,
      label: 'Dashboard',
    },
    {
      key: ROUTES.BOOK_PARKING,
      icon: <CarOutlined />,
      label: 'Book Parking',
    },
    {
      key: ROUTES.MY_RESERVATIONS,
      icon: <UnorderedListOutlined />,
      label: 'My Reservations',
    },
    {
      key: ROUTES.MY_PENALTIES,
      icon: <DollarOutlined />,
      label: 'My Penalties',
    },
  ];

  // Attendant menu items
  const attendantMenuItems = [
    {
      key: ROUTES.ATTENDANT_DASHBOARD,
      icon: <DashboardOutlined />,
      label: 'Dashboard',
    },
    {
      key: ROUTES.ATTENDANT_SCANNER,
      icon: <ScanOutlined />,
      label: 'QR Scanner',
    },
    {
      key: ROUTES.ATTENDANT_VERIFICATION_HISTORY,
      icon: <HistoryOutlined />,
      label: 'Verification History',
    },
  ];

  // Admin menu items
  const adminMenuItems = [
    {
      key: ROUTES.ADMIN_DASHBOARD,
      icon: <DashboardOutlined />,
      label: 'Dashboard',
    },
    {
      key: ROUTES.ADMIN_USERS,
      icon: <UserOutlined />,
      label: 'Users',
    },
    {
      key: ROUTES.ADMIN_PARKING_LOTS,
      icon: <EnvironmentOutlined />,
      label: 'Parking Lots',
    },
    {
      key: ROUTES.ADMIN_REPORTS,
      icon: <BarChartOutlined />,
      label: 'Reports',
    },
    {
      key: ROUTES.ADMIN_PENALTIES,
      icon: <WarningOutlined />,
      label: 'Penalties',
    },
    {
      key: ROUTES.ADMIN_ACTIVITY_LOG,
      icon: <FileTextOutlined />,
      label: 'Activity Log',
    },
  ];

  // Get menu items based on role
  const getMenuItems = () => {
    if (isStudent) return studentMenuItems;
    if (isAttendant) return attendantMenuItems;
    if (isAdmin) return adminMenuItems;
    return [];
  };

  const menuItems = getMenuItems();

  const handleMenuClick = ({ key }: { key: string }) => {
    navigate(key);
  };

  return (
    <Sider
      collapsible
      collapsed={sidebarCollapsed}
      onCollapse={toggleSidebar}
      breakpoint="lg"
      style={{
        overflow: 'auto',
        height: '100vh',
        position: 'sticky',
        top: 0,
        left: 0,
      }}
    >
      <div
        style={{
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
          fontSize: sidebarCollapsed ? 14 : 18,
          fontWeight: 'bold',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
        }}
      >
        {sidebarCollapsed ? 'SPMS' : 'Smart Parking'}
      </div>
      <Menu
        theme="dark"
        mode="inline"
        selectedKeys={[location.pathname]}
        items={menuItems}
        onClick={handleMenuClick}
        style={{ marginTop: 8 }}
      />
    </Sider>
  );
};

export default Sidebar;

