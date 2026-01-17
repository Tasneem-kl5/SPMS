import React, { useState } from 'react';
import {
  Card,
  Table,
  Typography,
  Tag,
  Space,
  Select,
  Statistic,
  Row,
  Col,
} from 'antd';
import { DollarOutlined, WarningOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { penaltyApi } from '@/api/penalty.api';
import { PenaltyStatus } from '@/types/common.types';
import { formatDateTime, formatCurrency } from '@/utils/formatters';
import StatusBadge from '@/components/Common/StatusBadge';
import LoadingSpinner from '@/components/Common/LoadingSpinner';
import EmptyState from '@/components/Common/EmptyState';

const { Title, Text } = Typography;

const MyPenalties: React.FC = () => {
  const [statusFilter, setStatusFilter] = useState<PenaltyStatus | undefined>();

  const { data: penalties, isLoading } = useQuery({
    queryKey: ['my-penalties'],
    queryFn: penaltyApi.getMyPenalties,
  });

  if (isLoading) return <LoadingSpinner />;

  // Calculate stats
  const totalPenalties = penalties?.length || 0;
  const activePenalties = penalties?.filter((p) => p.status === PenaltyStatus.Active).length || 0;
  const totalAmount = penalties?.reduce((sum, p) => sum + p.amount, 0) || 0;
  const totalPaid = penalties
    ?.filter((p) => p.status === PenaltyStatus.Paid)
    .reduce((sum, p) => sum + p.amount, 0) || 0;
  const totalDue = penalties
    ?.filter((p) => p.status === PenaltyStatus.Active)
    .reduce((sum, p) => sum + p.amount, 0) || 0;

  const filteredPenalties = penalties?.filter((p) => 
    statusFilter === undefined || p.status === statusFilter
  ) || [];

  const columns = [
    {
      title: 'Penalty ID',
      dataIndex: 'penaltyId',
      key: 'penaltyId',
      width: 120,
    },
    {
      title: 'Reason',
      dataIndex: 'reason',
      key: 'reason',
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      render: (amount: number) => formatCurrency(amount),
    },
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      render: (date: string) => formatDateTime(date),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: number) => <StatusBadge status={status} type="penalty" />,
    },
    {
      title: 'Paid At',
      dataIndex: 'paidAt',
      key: 'paidAt',
      render: (date?: string) => date ? formatDateTime(date) : '-',
    },
  ];

  return (
    <div>
      <Title level={2}>My Penalties</Title>

      {/* Stats Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Penalties"
              value={totalPenalties}
              prefix={<WarningOutlined />}
              valueStyle={{ color: '#ff4d4f' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Active Penalties"
              value={activePenalties}
              prefix={<WarningOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Amount Due"
              value={totalDue}
              prefix={<DollarOutlined />}
              valueStyle={{ color: '#ff4d4f' }}
              precision={2}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Paid"
              value={totalPaid}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
              precision={2}
            />
          </Card>
        </Col>
      </Row>

      <Card>
        <div style={{ marginBottom: 16 }}>
          <Space>
            <Text strong>Filter by Status:</Text>
            <Select
              style={{ width: 200 }}
              placeholder="All Statuses"
              allowClear
              value={statusFilter}
              onChange={setStatusFilter}
            >
              <Select.Option value={PenaltyStatus.Active}>Active</Select.Option>
              <Select.Option value={PenaltyStatus.Paid}>Paid</Select.Option>
              <Select.Option value={PenaltyStatus.Waived}>Waived</Select.Option>
            </Select>
          </Space>
        </div>

        {filteredPenalties.length > 0 ? (
          <>
            <Table
              dataSource={filteredPenalties}
              columns={columns}
              rowKey="id"
              pagination={{
                pageSize: 10,
                showTotal: (total) => `Total ${total} penalties`,
              }}
              expandable={{
                expandedRowRender: (record) => (
                  <div style={{ padding: '12px 0' }}>
                    <Space direction="vertical">
                      {record.reservationId && (
                        <div>
                          <Text strong>Related Reservation: </Text>
                          <Text>{record.reservationId}</Text>
                        </div>
                      )}
                      {record.waivedAt && (
                        <div>
                          <Text strong>Waived At: </Text>
                          <Text>{formatDateTime(record.waivedAt)}</Text>
                        </div>
                      )}
                      {record.waivedReason && (
                        <div>
                          <Text strong>Waived Reason: </Text>
                          <Text>{record.waivedReason}</Text>
                        </div>
                      )}
                    </Space>
                  </div>
                ),
              }}
            />
            {activePenalties > 0 && (
              <div style={{ marginTop: 16, padding: 16, background: '#fff7e6', borderRadius: 4 }}>
                <Space>
                  <WarningOutlined style={{ color: '#faad14' }} />
                  <Text strong>
                    You have {activePenalties} active {activePenalties === 1 ? 'penalty' : 'penalties'} 
                    totaling {formatCurrency(totalDue)}. Please contact administration for payment.
                  </Text>
                </Space>
              </div>
            )}
          </>
        ) : (
          <EmptyState
            message="No Penalties Found"
            description="You don't have any penalties matching the selected filter"
          />
        )}
      </Card>
    </div>
  );
};

export default MyPenalties;
