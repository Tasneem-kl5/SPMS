import React from 'react';
import {
  Card,
  Row,
  Col,
  Statistic,
  Typography,
  Table,
  Button,
  Space,
  Tag,
} from 'antd';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  QrcodeOutlined,
  UserOutlined,
  CalendarOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { verificationApi } from '@/api/verification.api';
import { ROUTES } from '@/utils/constants';
import { formatDateTime } from '@/utils/formatters';
import LoadingSpinner from '@/components/Common/LoadingSpinner';
import EmptyState from '@/components/Common/EmptyState';

const { Title, Text } = Typography;

const AttendantDashboard: React.FC = () => {
  const navigate = useNavigate();

  // Fetch today's report
  const { data: todayData, isLoading: loadingToday } = useQuery({
    queryKey: ['today-report'],
    queryFn: verificationApi.getTodayReport,
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Fetch schedule
  const { data: schedule, isLoading: loadingSchedule } = useQuery({
    queryKey: ['schedule'],
    queryFn: verificationApi.getSchedule,
  });

  if (loadingToday || loadingSchedule) return <LoadingSpinner />;

  const stats = todayData?.stats;
  const recentVerifications = todayData?.verifications?.slice(0, 5) || [];
  
  const totalVerifications = stats?.totalVerifications || 0;
  const successfulVerifications = stats?.successfulVerifications || 0;
  const failedVerifications = totalVerifications - successfulVerifications;
  const successRate = totalVerifications > 0 
    ? ((successfulVerifications / totalVerifications) * 100).toFixed(1) 
    : 0;

  const columns = [
    {
      title: 'Time',
      dataIndex: 'timestamp',
      key: 'timestamp',
      render: (date: string) => formatDateTime(date, 'HH:mm'),
    },
    {
      title: 'Student',
      key: 'student',
      render: (_: any, record: any) => (
        <Space direction="vertical" size={0}>
          <Text strong>{record.reservation.studentName}</Text>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {record.reservation.studentId}
          </Text>
        </Space>
      ),
    },
    {
      title: 'Slot',
      dataIndex: ['reservation', 'slotLocation'],
      key: 'slot',
    },
    {
      title: 'Vehicle',
      dataIndex: ['reservation', 'vehicleNumber'],
      key: 'vehicle',
    },
    {
      title: 'Method',
      dataIndex: 'method',
      key: 'method',
      render: (method: string) => (
        <Tag color="blue">{method}</Tag>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'isSuccessful',
      key: 'status',
      render: (isSuccessful: boolean) =>
        isSuccessful ? (
          <Tag icon={<CheckCircleOutlined />} color="success">
            Success
          </Tag>
        ) : (
          <Tag icon={<CloseCircleOutlined />} color="error">
            Failed
          </Tag>
        ),
    },
  ];

  return (
    <div>
      <Title level={2}>Attendant Dashboard</Title>

      {/* Schedule Card */}
      {schedule && (
        <Card style={{ marginBottom: 24, background: '#f0f5ff' }}>
          <Row gutter={16}>
            <Col span={12}>
              <Space direction="vertical" size={0}>
                <Text type="secondary">Today's Schedule</Text>
                <Title level={4} style={{ margin: 0 }}>
                  {schedule.shift}
                </Title>
              </Space>
            </Col>
            <Col span={12}>
              <Space direction="vertical" size={0}>
                <Text type="secondary">Assigned Zone</Text>
                <Title level={4} style={{ margin: 0 }}>
                  {schedule.assignedZone || 'All Zones'}
                </Title>
              </Space>
            </Col>
          </Row>
        </Card>
      )}

      {/* Stats Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Verifications"
              value={totalVerifications}
              prefix={<QrcodeOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Successful"
              value={successfulVerifications}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Failed"
              value={failedVerifications}
              prefix={<CloseCircleOutlined />}
              valueStyle={{ color: '#ff4d4f' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Success Rate"
              value={successRate}
              suffix="%"
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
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
            icon={<QrcodeOutlined />}
            onClick={() => navigate(ROUTES.ATTENDANT_SCANNER)}
          >
            Scan QR Code
          </Button>
          <Button
            size="large"
            onClick={() => navigate(ROUTES.ATTENDANT_VERIFICATION_HISTORY)}
          >
            View Full History
          </Button>
        </Space>
      </Card>

      {/* Verification Methods */}
      {stats?.verificationMethods && stats.verificationMethods.length > 0 && (
        <Card title="Verification Methods Today" style={{ marginBottom: 24 }}>
          <Row gutter={16}>
            {stats.verificationMethods.map((method: any) => (
              <Col span={8} key={method.method}>
                <Statistic
                  title={method.method}
                  value={method.count}
                  valueStyle={{ fontSize: 24 }}
                />
              </Col>
            ))}
          </Row>
        </Card>
      )}

      {/* Recent Verifications */}
      <Card title="Recent Verifications">
        {recentVerifications.length > 0 ? (
          <Table
            dataSource={recentVerifications}
            columns={columns}
            rowKey="verificationId"
            pagination={false}
          />
        ) : (
          <EmptyState
            message="No Verifications Yet"
            description="No verifications have been performed today"
            actionButton={{
              text: 'Start Scanning',
              onClick: () => navigate(ROUTES.ATTENDANT_SCANNER),
            }}
          />
        )}
      </Card>
    </div>
  );
};

export default AttendantDashboard;
