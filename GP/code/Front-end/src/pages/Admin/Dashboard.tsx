import React from 'react';
import {
  Card,
  Row,
  Col,
  Statistic,
  Typography,
  Progress,
  Space,
  Button,
} from 'antd';
import {
  UserOutlined,
  CarOutlined,
  CheckCircleOutlined,
  WarningOutlined,
  DollarOutlined,
  EnvironmentOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '@/api/admin.api';
import { ROUTES } from '@/utils/constants';
import { formatCurrency } from '@/utils/formatters';
import LoadingSpinner from '@/components/Common/LoadingSpinner';

const { Title, Text } = Typography;

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();

  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: adminApi.getDashboardStats,
    refetchInterval: 60000, // Refresh every minute
  });

  if (isLoading) return <LoadingSpinner />;

  const slotOccupancyRate = stats?.totalParkingSlots
    ? ((stats.occupiedSlots / stats.totalParkingSlots) * 100).toFixed(1)
    : 0;

  const reservationCompletionRate = stats?.totalReservations
    ? (((stats.totalReservations - stats.cancelledReservations) / stats.totalReservations) * 100).toFixed(1)
    : 0;

  return (
    <div>
      <Title level={2}>Admin Dashboard</Title>

      {/* User Statistics */}
      <Card title="User Statistics" style={{ marginBottom: 24 }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Total Users"
                value={stats?.totalUsers || 0}
                prefix={<UserOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Students"
                value={stats?.totalStudents || 0}
                prefix={<UserOutlined />}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Attendants"
                value={stats?.totalAttendants || 0}
                prefix={<UserOutlined />}
                valueStyle={{ color: '#722ed1' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Admins"
                value={stats?.totalAdmins || 0}
                prefix={<UserOutlined />}
                valueStyle={{ color: '#fa541c' }}
              />
            </Card>
          </Col>
        </Row>
      </Card>

      {/* Parking Statistics */}
      <Card title="Parking Statistics" style={{ marginBottom: 24 }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Total Parking Lots"
                value={stats?.totalParkingLots || 0}
                prefix={<EnvironmentOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Total Slots"
                value={stats?.totalParkingSlots || 0}
                prefix={<CarOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Available Slots"
                value={stats?.availableSlots || 0}
                prefix={<CheckCircleOutlined />}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Occupied Slots"
                value={stats?.occupiedSlots || 0}
                prefix={<CarOutlined />}
                valueStyle={{ color: '#faad14' }}
              />
            </Card>
          </Col>
        </Row>
        <Row gutter={16} style={{ marginTop: 16 }}>
          <Col span={24}>
            <Card>
              <Text strong>Slot Occupancy Rate</Text>
              <Progress
                percent={Number(slotOccupancyRate)}
                strokeColor={{
                  '0%': '#108ee9',
                  '100%': '#87d068',
                }}
                style={{ marginTop: 8 }}
              />
            </Card>
          </Col>
        </Row>
      </Card>

      {/* Reservation Statistics */}
      <Card title="Reservation Statistics" style={{ marginBottom: 24 }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Total Reservations"
                value={stats?.totalReservations || 0}
                prefix={<CarOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Active"
                value={stats?.activeReservations || 0}
                prefix={<CheckCircleOutlined />}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Pending"
                value={stats?.pendingReservations || 0}
                prefix={<WarningOutlined />}
                valueStyle={{ color: '#faad14' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Cancelled"
                value={stats?.cancelledReservations || 0}
                valueStyle={{ color: '#ff4d4f' }}
              />
            </Card>
          </Col>
        </Row>
        <Row gutter={16} style={{ marginTop: 16 }}>
          <Col span={24}>
            <Card>
              <Text strong>Reservation Completion Rate</Text>
              <Progress
                percent={Number(reservationCompletionRate)}
                strokeColor={{
                  '0%': '#108ee9',
                  '100%': '#87d068',
                }}
                style={{ marginTop: 8 }}
              />
            </Card>
          </Col>
        </Row>
      </Card>

      {/* Financial Statistics */}
      <Card title="Financial Overview" style={{ marginBottom: 24 }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} lg={8}>
            <Card>
              <Statistic
                title="Total Penalties"
                value={stats?.totalPenalties || 0}
                prefix={<WarningOutlined />}
                valueStyle={{ color: '#ff4d4f' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={8}>
            <Card>
              <Statistic
                title="Active Penalties"
                value={stats?.activePenalties || 0}
                prefix={<WarningOutlined />}
                valueStyle={{ color: '#faad14' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={8}>
            <Card>
              <Statistic
                title="Total Revenue"
                value={stats?.totalRevenue || 0}
                prefix={<DollarOutlined />}
                valueStyle={{ color: '#52c41a' }}
                precision={2}
                formatter={(value) => formatCurrency(Number(value))}
              />
            </Card>
          </Col>
        </Row>
      </Card>

      {/* Quick Actions */}
      <Card title="Quick Actions">
        <Space size="middle" wrap>
          <Button
            type="primary"
            size="large"
            onClick={() => navigate(ROUTES.ADMIN_USERS)}
          >
            Manage Users
          </Button>
          <Button size="large" onClick={() => navigate(ROUTES.ADMIN_PARKING_LOTS)}>
            Manage Parking Lots
          </Button>
          <Button size="large" onClick={() => navigate(ROUTES.ADMIN_PENALTIES)}>
            Manage Penalties
          </Button>
          <Button size="large" onClick={() => navigate(ROUTES.ADMIN_REPORTS)}>
            View Reports
          </Button>
        </Space>
      </Card>
    </div>
  );
};

export default AdminDashboard;
