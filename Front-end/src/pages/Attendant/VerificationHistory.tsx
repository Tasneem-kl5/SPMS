import React, { useState } from 'react';
import { Card, Table, Typography, Space, Button, Tag, DatePicker } from 'antd';
import { DownloadOutlined, CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import dayjs, { Dayjs } from 'dayjs';
import { verificationApi } from '@/api/verification.api';
import { formatDateTime } from '@/utils/formatters';
import LoadingSpinner from '@/components/Common/LoadingSpinner';
import EmptyState from '@/components/Common/EmptyState';

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

const VerificationHistory: React.FC = () => {
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null]>([null, null]);

  const { data, isLoading } = useQuery({
    queryKey: ['verification-history', page, pageSize],
    queryFn: () => verificationApi.getHistory(page, pageSize),
  });

  const verifications = data?.Data || data?.data || data?.items || [];
  const totalCount = data?.TotalCount || data?.totalCount || 0;

  const handleExport = () => {
    // Export to CSV
    const headers = ['Time', 'Student Name', 'Student ID', 'Vehicle', 'Slot', 'Method', 'Status'];
    const csvData = verifications.map((v: any) => [
      formatDateTime(v.timestamp),
      v.reservation.studentName,
      v.reservation.studentId,
      v.reservation.vehicleNumber,
      v.reservation.slotLocation,
      v.method,
      v.isSuccessful ? 'Success' : 'Failed',
    ]);

    const csvContent = [
      headers.join(','),
      ...csvData.map((row: any[]) => row.map((cell) => `"${cell}"`).join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `verification-history-${dayjs().format('YYYY-MM-DD')}.csv`;
    link.click();
  };

  const columns = [
    {
      title: 'Verification ID',
      dataIndex: 'verificationId',
      key: 'verificationId',
      width: 150,
    },
    {
      title: 'Date & Time',
      dataIndex: 'timestamp',
      key: 'timestamp',
      render: (date: string) => formatDateTime(date),
      sorter: (a: any, b: any) =>
        new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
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
      title: 'Vehicle',
      dataIndex: ['reservation', 'vehicleNumber'],
      key: 'vehicle',
    },
    {
      title: 'Slot',
      dataIndex: ['reservation', 'slotLocation'],
      key: 'slot',
    },
    {
      title: 'Reservation ID',
      dataIndex: ['reservation', 'reservationId'],
      key: 'reservationId',
    },
    {
      title: 'Method',
      dataIndex: 'method',
      key: 'method',
      render: (method: string) => <Tag color="blue">{method}</Tag>,
      filters: [
        { text: 'QR Code', value: 'QR' },
        { text: 'Reservation ID', value: 'ID' },
        { text: 'Manual', value: 'Manual' },
      ],
      onFilter: (value: any, record: any) => record.method === value,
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
      filters: [
        { text: 'Success', value: true },
        { text: 'Failed', value: false },
      ],
      onFilter: (value: any, record: any) => record.isSuccessful === value,
    },
  ];

  if (isLoading) return <LoadingSpinner />;

  // Filter by date range if selected
  const filteredVerifications = verifications.filter((v: any) => {
    if (!dateRange[0] || !dateRange[1]) return true;
    const vDate = dayjs(v.timestamp);
    return vDate.isAfter(dateRange[0]) && vDate.isBefore(dateRange[1]);
  });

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
          Verification History
        </Title>
        <Button icon={<DownloadOutlined />} onClick={handleExport}>
          Export to CSV
        </Button>
      </div>

      <Card>
        <div style={{ marginBottom: 16 }}>
          <Space>
            <Text strong>Filter by Date:</Text>
            <RangePicker
              value={dateRange}
              onChange={(dates) => setDateRange(dates as [Dayjs | null, Dayjs | null])}
            />
          </Space>
        </div>

        {filteredVerifications.length > 0 ? (
          <Table
            dataSource={filteredVerifications}
            columns={columns}
            rowKey="verificationId"
            pagination={{
              current: page,
              pageSize: pageSize,
              total: totalCount || filteredVerifications.length,
              showTotal: (total) => `Total ${total} verifications`,
              onChange: (newPage) => setPage(newPage),
            }}
          />
        ) : (
          <EmptyState
            message="No Verification History"
            description="No verifications found for the selected criteria"
          />
        )}
      </Card>
    </div>
  );
};

export default VerificationHistory;
