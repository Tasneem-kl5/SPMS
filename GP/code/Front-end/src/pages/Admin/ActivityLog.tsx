import React, { useState } from 'react';
import { Card, Table, Typography, Tag, Space, Input, DatePicker } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '@/api/admin.api';
import { formatDateTime } from '@/utils/formatters';
import type { ColumnsType } from 'antd/es/table';

const { Title } = Typography;
const { RangePicker } = DatePicker;

interface ActivityLogEntry {
  id: number;
  action: string;
  entityType: string;
  entityId: number;
  userId: string;
  userName: string;
  details: string;
  ipAddress: string;
  timestamp: string;
}

const ActivityLog: React.FC = () => {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [searchText, setSearchText] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['activity-log', page, pageSize],
    queryFn: () => adminApi.getActivityLog(page, pageSize),
  });

  const getActionColor = (action: string) => {
    const actionLower = action.toLowerCase();
    if (actionLower.includes('create') || actionLower.includes('add')) return 'green';
    if (actionLower.includes('update') || actionLower.includes('edit')) return 'blue';
    if (actionLower.includes('delete') || actionLower.includes('remove')) return 'red';
    if (actionLower.includes('login')) return 'cyan';
    if (actionLower.includes('logout')) return 'orange';
    return 'default';
  };

  const columns: ColumnsType<ActivityLogEntry> = [
    {
      title: 'Timestamp',
      dataIndex: 'timestamp',
      key: 'timestamp',
      render: (timestamp: string) => formatDateTime(timestamp),
      width: 180,
    },
    {
      title: 'User',
      dataIndex: 'userName',
      key: 'userName',
      width: 150,
    },
    {
      title: 'Action',
      dataIndex: 'action',
      key: 'action',
      render: (action: string) => (
        <Tag color={getActionColor(action)}>{action}</Tag>
      ),
      width: 150,
    },
    {
      title: 'Entity Type',
      dataIndex: 'entityType',
      key: 'entityType',
      width: 120,
    },
    {
      title: 'Details',
      dataIndex: 'details',
      key: 'details',
      ellipsis: true,
    },
    {
      title: 'IP Address',
      dataIndex: 'ipAddress',
      key: 'ipAddress',
      width: 130,
    },
  ];

  const filteredData = (data?.items || data?.Items)?.filter((item: ActivityLogEntry) =>
    Object.values(item).some(
      (value) =>
        value &&
        value.toString().toLowerCase().includes(searchText.toLowerCase())
    )
  );

  return (
    <div>
      <Title level={2}>Activity Log</Title>

      <Card>
        <Space style={{ marginBottom: 16 }} wrap>
          <Input
            placeholder="Search activity..."
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 300 }}
            allowClear
          />
          <RangePicker />
        </Space>

        <Table
          columns={columns}
          dataSource={filteredData || data?.items || data?.Items || []}
          rowKey="id"
          loading={isLoading}
          pagination={{
            current: page,
            pageSize: pageSize,
            total: data?.totalCount || data?.TotalCount || 0,
            showSizeChanger: true,
            showTotal: (total) => `Total ${total} entries`,
            onChange: (newPage, newPageSize) => {
              setPage(newPage);
              setPageSize(newPageSize);
            },
          }}
          scroll={{ x: 900 }}
        />
      </Card>
    </div>
  );
};

export default ActivityLog;

