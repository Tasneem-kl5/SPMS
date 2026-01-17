import React from 'react';
import { Row, Col, Card, Statistic, Button, Table, Typography, Space } from 'antd';
import { CarOutlined, CheckCircleOutlined, WarningOutlined, CloseCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { reservationApi } from '@/api/reservation.api';
import { penaltyApi } from '@/api/penalty.api';
import { ROUTES } from '@/utils/constants';
import { formatDateTime } from '@/utils/formatters';
import StatusBadge from '@/components/Common/StatusBadge';
import LoadingSpinner from '@/components/Common/LoadingSpinner';
import EmptyState from '@/components/Common/EmptyState';
import { ReservationStatus } from '@/types/common.types';

const { Title } = Typography;

const StudentDashboard: React.FC = () => {
  const navigate = useNavigate();

  // Fetch reservations
  const { data: reservations, isLoading: loadingReservations } = useQuery({
    queryKey: ['my-reservations'],
    queryFn: reservationApi.getMyReservations,
  });

  // Fetch penalties
  const { data: penalties, isLoading: loadingPenalties } = useQuery({
    queryKey: ['my-penalties'],
    queryFn: penaltyApi.getMyPenalties,
  });

  if (loadingReservations || loadingPenalties) {
    return <LoadingSpinner />;
  }

  // Calculate stats
  const totalReservations = reservations?.length || 0;
  const activeReservations = reservations?.filter(
    r => r.status === ReservationStatus.Confirmed || r.status === ReservationStatus.Pending
  ).length || 0;
  const activePenalties = penalties?.filter(p => p.status === 0).length || 0;
  const noShowCount = reservations?.filter(r => r.status === ReservationStatus.NoShow).length || 0;

  // Get upcoming reservations (next 5)
  const upcomingReservations = reservations
    ?.filter(r => new Date(r.startTime) > new Date() && r.status !== ReservationStatus.Cancelled)
    ?.sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
    ?.slice(0, 5) || [];

  const columns = [
    {
      title: 'Slot',
      dataIndex: 'slotLocation',
      key: 'slotLocation',
    },
    {
      title: 'Start Time',
      dataIndex: 'startTime',
      key: 'startTime',
      render: (date: string) => formatDateTime(date),
    },
    {
      title: 'End Time',
      dataIndex: 'endTime',
      key: 'endTime',
      render: (date: string) => formatDateTime(date),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: number) => <StatusBadge status={status} type="reservation" />,
    },
  ];

  return (
    <div>
      <Title level={2}>Student Dashboard</Title>

      {/* Stats Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Reservations"
              value={totalReservations}
              prefix={<CarOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Active Reservations"
              value={activeReservations}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Pending Penalties"
              value={activePenalties}
              prefix={<WarningOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="No-Show Count"
              value={noShowCount}
              prefix={<CloseCircleOutlined />}
              valueStyle={{ color: '#ff4d4f' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Quick Actions */}
      <Card title="Quick Actions" style={{ marginBottom: 24 }}>
        <Space size="middle" wrap>
          <Button
            type="primary"
            size="large"
            icon={<CarOutlined />}
            onClick={() => navigate(ROUTES.BOOK_PARKING)}
          >
            Book Parking
          </Button>
          <Button
            size="large"
            onClick={() => navigate(ROUTES.MY_RESERVATIONS)}
          >
            View All Reservations
          </Button>
          {activePenalties > 0 && (
            <Button
              danger
              size="large"
              onClick={() => navigate(ROUTES.MY_PENALTIES)}
            >
              View Penalties ({activePenalties})
            </Button>
          )}
        </Space>
      </Card>

      {/* Upcoming Reservations */}
      <Card title="Upcoming Reservations">
        {upcomingReservations.length > 0 ? (
          <Table
            dataSource={upcomingReservations}
            columns={columns}
            rowKey="id"
            pagination={false}
          />
        ) : (
          <EmptyState
            message="No Upcoming Reservations"
            description="You don't have any upcoming parking reservations"
            actionButton={{
              text: 'Book Parking Now',
              onClick: () => navigate(ROUTES.BOOK_PARKING),
            }}
          />
        )}
      </Card>
    </div>
  );
};

export default StudentDashboard;
