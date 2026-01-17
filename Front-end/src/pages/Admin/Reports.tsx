import React, { useState } from 'react';
import {
  Card,
  Tabs,
  Table,
  DatePicker,
  Space,
  Button,
  Typography,
} from 'antd';
import { DownloadOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import dayjs, { Dayjs } from 'dayjs';
import { adminApi } from '@/api/admin.api';
import { formatDateTime, formatCurrency } from '@/utils/formatters';
import LoadingSpinner from '@/components/Common/LoadingSpinner';
import EmptyState from '@/components/Common/EmptyState';

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;
const { TabPane } = Tabs;

const Reports: React.FC = () => {
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null]>([null, null]);

  const startDate = dateRange[0]?.toISOString();
  const endDate = dateRange[1]?.toISOString();

  // Fetch usage report
  const { data: usageData, isLoading: usageLoading } = useQuery({
    queryKey: ['usage-report', startDate, endDate],
    queryFn: () => adminApi.getUsageReport(startDate, endDate),
  });

  // Fetch peak hours report
  const { data: peakHoursData, isLoading: peakHoursLoading } = useQuery({
    queryKey: ['peak-hours-report', startDate, endDate],
    queryFn: () => adminApi.getPeakHoursReport(startDate, endDate),
  });

  // Fetch violation report
  const { data: violationsData, isLoading: violationsLoading } = useQuery({
    queryKey: ['violations-report', startDate, endDate],
    queryFn: () => adminApi.getViolationsReport(startDate, endDate),
  });

  const exportToCSV = (data: any[], filename: string, headers: string[]) => {
    const csvContent = [
      headers.join(','),
      ...data.map((row) =>
        headers
          .map((header) => {
            const key = header.toLowerCase().replace(/ /g, '');
            return `"${row[key] || ''}"`;
          })
          .join(',')
      ),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${filename}-${dayjs().format('YYYY-MM-DD')}.csv`;
    link.click();
  };

  const usageColumns = [
    {
      title: 'Parking Lot',
      dataIndex: 'parkingLotName',
      key: 'parkingLotName',
    },
    {
      title: 'Slot ID',
      dataIndex: 'slotId',
      key: 'slotId',
    },
    {
      title: 'Total Reservations',
      dataIndex: 'totalReservations',
      key: 'totalReservations',
      sorter: (a: any, b: any) => a.totalReservations - b.totalReservations,
    },
    {
      title: 'Total Hours Used',
      dataIndex: 'totalHoursUsed',
      key: 'totalHoursUsed',
      render: (hours: number) => `${hours.toFixed(2)} hrs`,
      sorter: (a: any, b: any) => a.totalHoursUsed - b.totalHoursUsed,
    },
  ];

  const peakHoursColumns = [
    {
      title: 'Hour',
      dataIndex: 'hour',
      key: 'hour',
      render: (hour: number) => `${hour}:00 - ${hour + 1}:00`,
    },
    {
      title: 'Number of Reservations',
      dataIndex: 'numberOfReservations',
      key: 'numberOfReservations',
      sorter: (a: any, b: any) => a.numberOfReservations - b.numberOfReservations,
    },
  ];

  const violationsColumns = [
    {
      title: 'Student Name',
      dataIndex: 'studentName',
      key: 'studentName',
    },
    {
      title: 'Email',
      dataIndex: 'studentEmail',
      key: 'studentEmail',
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
      title: 'Date Issued',
      dataIndex: 'dateIssued',
      key: 'dateIssued',
      render: (date: string) => formatDateTime(date),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
    },
  ];

  if (usageLoading || peakHoursLoading || violationsLoading) return <LoadingSpinner />;

  return (
    <div>
      <Title level={2}>Reports & Analytics</Title>

      <Card style={{ marginBottom: 24 }}>
        <Space>
          <Text strong>Select Date Range:</Text>
          <RangePicker
            value={dateRange}
            onChange={(dates) => setDateRange(dates as [Dayjs | null, Dayjs | null])}
          />
        </Space>
      </Card>

      <Tabs defaultActiveKey="usage">
        <TabPane tab="Parking Usage" key="usage">
          <Card
            extra={
              <Button
                icon={<DownloadOutlined />}
                onClick={() =>
                  exportToCSV(
                    usageData || [],
                    'usage-report',
                    ['Parking Lot', 'Slot ID', 'Total Reservations', 'Total Hours Used']
                  )
                }
              >
                Export
              </Button>
            }
          >
            {usageData && usageData.length > 0 ? (
              <Table
                dataSource={usageData}
                columns={usageColumns}
                rowKey={(record) => `${record.parkingLotName}-${record.slotId}`}
                pagination={{ pageSize: 10 }}
              />
            ) : (
              <EmptyState
                message="No Usage Data"
                description="No parking usage data available for the selected period"
              />
            )}
          </Card>
        </TabPane>

        <TabPane tab="Peak Hours" key="peak-hours">
          <Card
            extra={
              <Button
                icon={<DownloadOutlined />}
                onClick={() =>
                  exportToCSV(
                    peakHoursData || [],
                    'peak-hours-report',
                    ['Hour', 'Number of Reservations']
                  )
                }
              >
                Export
              </Button>
            }
          >
            {peakHoursData && peakHoursData.length > 0 ? (
              <Table
                dataSource={peakHoursData}
                columns={peakHoursColumns}
                rowKey="hour"
                pagination={false}
              />
            ) : (
              <EmptyState
                message="No Peak Hours Data"
                description="No peak hours data available for the selected period"
              />
            )}
          </Card>
        </TabPane>

        <TabPane tab="Violations" key="violations">
          <Card
            extra={
              <Button
                icon={<DownloadOutlined />}
                onClick={() =>
                  exportToCSV(
                    violationsData || [],
                    'violations-report',
                    ['Student Name', 'Email', 'Reason', 'Amount', 'Date Issued', 'Status']
                  )
                }
              >
                Export
              </Button>
            }
          >
            {violationsData && violationsData.length > 0 ? (
              <Table
                dataSource={violationsData}
                columns={violationsColumns}
                rowKey="dateIssued"
                pagination={{ pageSize: 10 }}
              />
            ) : (
              <EmptyState
                message="No Violations Data"
                description="No violations data available for the selected period"
              />
            )}
          </Card>
        </TabPane>
      </Tabs>
    </div>
  );
};

export default Reports;
