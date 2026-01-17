import React, { useState } from 'react';
import {
  Card,
  Table,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  Space,
  Typography,
  Tag,
  Row,
  Col,
  Statistic,
  message,
  DatePicker,
} from 'antd';
import {
  PlusOutlined,
  DollarOutlined,
  WarningOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import dayjs, { Dayjs } from 'dayjs';
import { penaltyApi } from '@/api/penalty.api';
import { PenaltyStatus } from '@/types/common.types';
import { formatDateTime, formatCurrency } from '@/utils/formatters';
import StatusBadge from '@/components/Common/StatusBadge';
import LoadingSpinner from '@/components/Common/LoadingSpinner';
import EmptyState from '@/components/Common/EmptyState';

const { Title, Text } = Typography;
const { TextArea } = Input;
const { RangePicker } = DatePicker;

const Penalties: React.FC = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [statusFilter, setStatusFilter] = useState<PenaltyStatus | undefined>();
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null]>([null, null]);
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [waiveModalVisible, setWaiveModalVisible] = useState(false);
  const [selectedPenalty, setSelectedPenalty] = useState<any>(null);
  const [form] = Form.useForm();
  const [waiveForm] = Form.useForm();

  const startDate = dateRange[0]?.toISOString();
  const endDate = dateRange[1]?.toISOString();

  // Fetch penalties
  const { data: penaltiesData, isLoading: penaltiesLoading } = useQuery({
    queryKey: ['all-penalties', statusFilter, startDate, endDate, page, pageSize],
    queryFn: () => penaltyApi.getAllPenalties(statusFilter, startDate, endDate, page, pageSize),
  });

  // Fetch statistics
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['penalty-statistics'],
    queryFn: penaltyApi.getStatistics,
  });

  // Create penalty mutation
  const createMutation = useMutation({
    mutationFn: penaltyApi.createPenalty,
    onSuccess: () => {
      message.success('Penalty created successfully');
      setCreateModalVisible(false);
      form.resetFields();
      queryClient.invalidateQueries({ queryKey: ['all-penalties'] });
      queryClient.invalidateQueries({ queryKey: ['penalty-statistics'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.message || 'Failed to create penalty');
    },
  });

  // Waive penalty mutation
  const waiveMutation = useMutation({
    mutationFn: ({ id, reason }: { id: number; reason: string }) =>
      penaltyApi.waivePenalty(id, { reason }),
    onSuccess: () => {
      message.success('Penalty waived successfully');
      setWaiveModalVisible(false);
      waiveForm.resetFields();
      setSelectedPenalty(null);
      queryClient.invalidateQueries({ queryKey: ['all-penalties'] });
      queryClient.invalidateQueries({ queryKey: ['penalty-statistics'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.message || 'Failed to waive penalty');
    },
  });

  // Mark as paid mutation
  const markPaidMutation = useMutation({
    mutationFn: penaltyApi.markAsPaid,
    onSuccess: () => {
      message.success('Penalty marked as paid');
      queryClient.invalidateQueries({ queryKey: ['all-penalties'] });
      queryClient.invalidateQueries({ queryKey: ['penalty-statistics'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.message || 'Failed to mark penalty as paid');
    },
  });

  const handleCreatePenalty = () => {
    form.validateFields().then((values) => {
      createMutation.mutate(values);
    });
  };

  const handleWaivePenalty = () => {
    waiveForm.validateFields().then((values) => {
      if (selectedPenalty) {
        waiveMutation.mutate({ id: selectedPenalty.id, reason: values.reason });
      }
    });
  };

  const handleMarkAsPaid = (penaltyId: number) => {
    Modal.confirm({
      title: 'Mark as Paid',
      content: 'Are you sure you want to mark this penalty as paid?',
      onOk: () => markPaidMutation.mutate(penaltyId),
    });
  };

  const handleWaiveClick = (penalty: any) => {
    setSelectedPenalty(penalty);
    setWaiveModalVisible(true);
  };

  const penalties = penaltiesData?.data || [];
  const paginationInfo = penaltiesData?.pagination;

  const columns = [
    {
      title: 'Penalty ID',
      dataIndex: 'penaltyId',
      key: 'penaltyId',
      width: 120,
    },
    {
      title: 'Student',
      key: 'student',
      render: (_: any, record: any) => (
        <Space direction="vertical" size={0}>
          <Text strong>{record.student?.name}</Text>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {record.student?.studentId}
          </Text>
        </Space>
      ),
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
      sorter: (a: any, b: any) => a.amount - b.amount,
    },
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      render: (date: string) => formatDateTime(date),
      sorter: (a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime(),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: number) => <StatusBadge status={status} type="penalty" />,
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: any) => (
        <Space>
          {record.status === PenaltyStatus.Active && (
            <>
              <Button
                size="small"
                type="primary"
                onClick={() => handleMarkAsPaid(record.id)}
                loading={markPaidMutation.isPending}
              >
                Mark Paid
              </Button>
              <Button
                size="small"
                onClick={() => handleWaiveClick(record)}
              >
                Waive
              </Button>
            </>
          )}
        </Space>
      ),
    },
  ];

  if (penaltiesLoading || statsLoading) return <LoadingSpinner />;

  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 24,
        }}
      >
        <Title level={2} style={{ margin: 0 }}>
          Penalty Management
        </Title>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setCreateModalVisible(true)}
        >
          Create Penalty
        </Button>
      </div>

      {/* Statistics */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Penalties"
              value={stats?.totalPenalties || 0}
              prefix={<WarningOutlined />}
              valueStyle={{ color: '#ff4d4f' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Active"
              value={stats?.activePenalties || 0}
              prefix={<WarningOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Paid"
              value={stats?.paidPenalties || 0}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Amount"
              value={stats?.totalAmount || 0}
              prefix={<DollarOutlined />}
              precision={2}
              formatter={(value) => formatCurrency(Number(value))}
            />
          </Card>
        </Col>
      </Row>

      <Card>
        <div style={{ marginBottom: 16 }}>
          <Space wrap>
            <div>
              <Text strong>Filter by Status:</Text>
              <Select
                style={{ width: 150, marginLeft: 8 }}
                placeholder="All"
                allowClear
                value={statusFilter}
                onChange={setStatusFilter}
              >
                <Select.Option value={PenaltyStatus.Active}>Active</Select.Option>
                <Select.Option value={PenaltyStatus.Paid}>Paid</Select.Option>
                <Select.Option value={PenaltyStatus.Waived}>Waived</Select.Option>
              </Select>
            </div>
            <div>
              <Text strong>Date Range:</Text>
              <RangePicker
                style={{ marginLeft: 8 }}
                value={dateRange}
                onChange={(dates) => setDateRange(dates as [Dayjs | null, Dayjs | null])}
              />
            </div>
          </Space>
        </div>

        {penalties.length > 0 ? (
          <Table
            dataSource={penalties}
            columns={columns}
            rowKey="id"
            pagination={{
              current: page,
              pageSize: pageSize,
              total: paginationInfo?.totalCount || penalties.length,
              showTotal: (total) => `Total ${total} penalties`,
              onChange: (newPage) => setPage(newPage),
            }}
          />
        ) : (
          <EmptyState
            message="No Penalties Found"
            description="No penalties found matching the selected criteria"
          />
        )}
      </Card>

      {/* Create Penalty Modal */}
      <Modal
        title="Create Penalty"
        open={createModalVisible}
        onOk={handleCreatePenalty}
        onCancel={() => {
          setCreateModalVisible(false);
          form.resetFields();
        }}
        confirmLoading={createMutation.isPending}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="studentId"
            label="Student ID"
            rules={[{ required: true, message: 'Please enter student ID' }]}
          >
            <Input placeholder="Enter student ID (e.g., STU001)" />
          </Form.Item>

          <Form.Item name="reservationId" label="Reservation ID (Optional)">
            <InputNumber
              placeholder="Enter reservation ID if related"
              style={{ width: '100%' }}
            />
          </Form.Item>

          <Form.Item
            name="reason"
            label="Reason"
            rules={[{ required: true, message: 'Please enter reason' }]}
          >
            <Select placeholder="Select reason">
              <Select.Option value="No-Show">No-Show</Select.Option>
              <Select.Option value="Late Arrival">Late Arrival</Select.Option>
              <Select.Option value="Overstay">Overstay</Select.Option>
              <Select.Option value="Parking Violation">Parking Violation</Select.Option>
              <Select.Option value="Other">Other</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="amount"
            label="Amount"
            rules={[{ required: true, message: 'Please enter amount' }]}
          >
            <InputNumber
              placeholder="0.00"
              style={{ width: '100%' }}
              min={0}
              step={0.01}
              prefix="JOD"
            />
          </Form.Item>

          <Form.Item name="notes" label="Notes">
            <TextArea rows={3} placeholder="Additional notes (optional)" />
          </Form.Item>
        </Form>
      </Modal>

      {/* Waive Penalty Modal */}
      <Modal
        title="Waive Penalty"
        open={waiveModalVisible}
        onOk={handleWaivePenalty}
        onCancel={() => {
          setWaiveModalVisible(false);
          waiveForm.resetFields();
          setSelectedPenalty(null);
        }}
        confirmLoading={waiveMutation.isPending}
      >
        {selectedPenalty && (
          <Space direction="vertical" size="middle" style={{ width: '100%' }}>
            <div>
              <Text strong>Penalty ID: </Text>
              <Text>{selectedPenalty.penaltyId}</Text>
            </div>
            <div>
              <Text strong>Student: </Text>
              <Text>{selectedPenalty.student?.name}</Text>
            </div>
            <div>
              <Text strong>Amount: </Text>
              <Text>{formatCurrency(selectedPenalty.amount)}</Text>
            </div>

            <Form form={waiveForm} layout="vertical">
              <Form.Item
                name="reason"
                label="Waive Reason"
                rules={[{ required: true, message: 'Please enter reason for waiving' }]}
              >
                <TextArea rows={3} placeholder="Enter reason for waiving this penalty" />
              </Form.Item>
            </Form>
          </Space>
        )}
      </Modal>
    </div>
  );
};

export default Penalties;
