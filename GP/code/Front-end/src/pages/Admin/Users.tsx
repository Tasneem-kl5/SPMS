import React, { useState } from 'react';
import {
  Card,
  Table,
  Typography,
  Space,
  Button,
  Tag,
  Select,
  Modal,
  Form,
  Input,
  Switch,
  message,
} from 'antd';
import {
  UserAddOutlined,
  EditOutlined,
  CheckCircleOutlined,
  StopOutlined,
} from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '@/api/admin.api';
import { UserRole } from '@/types/common.types';
import { formatDateTime, getRoleName } from '@/utils/formatters';
import LoadingSpinner from '@/components/Common/LoadingSpinner';
import EmptyState from '@/components/Common/EmptyState';

const { Title, Text } = Typography;

const Users: React.FC = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [roleFilter, setRoleFilter] = useState<UserRole | undefined>();
  const [attendantModalVisible, setAttendantModalVisible] = useState(false);
  const [form] = Form.useForm();

  // Fetch users
  const { data, isLoading } = useQuery({
    queryKey: ['users', page, pageSize, roleFilter],
    queryFn: () => adminApi.getAllUsers(roleFilter, page, pageSize),
  });

  // Create attendant mutation
  const createAttendantMutation = useMutation({
    mutationFn: adminApi.createAttendant,
    onSuccess: () => {
      message.success('Attendant created successfully');
      setAttendantModalVisible(false);
      form.resetFields();
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.message || 'Failed to create attendant');
    },
  });

  // Update user status mutation
  const updateStatusMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      adminApi.updateUserStatus(id, isActive),
    onSuccess: () => {
      message.success('User status updated');
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.message || 'Failed to update user status');
    },
  });

  const handleCreateAttendant = () => {
    form.validateFields().then((values) => {
      createAttendantMutation.mutate(values);
    });
  };

  const handleToggleStatus = (userId: string, currentStatus: boolean) => {
    Modal.confirm({
      title: currentStatus ? 'Deactivate User' : 'Activate User',
      content: `Are you sure you want to ${currentStatus ? 'deactivate' : 'activate'} this user?`,
      onOk: () => updateStatusMutation.mutate({ id: userId, isActive: !currentStatus }),
    });
  };

  const users = data?.data || [];
  const pagination = data?.pagination;

  const columns = [
    {
      title: 'Full Name',
      dataIndex: 'fullName',
      key: 'fullName',
      sorter: (a: any, b: any) => a.fullName.localeCompare(b.fullName),
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
      render: (role: UserRole) => {
        const colors = {
          [UserRole.Admin]: 'red',
          [UserRole.Attendant]: 'purple',
          [UserRole.Student]: 'blue',
        };
        return <Tag color={colors[role]}>{getRoleName(role)}</Tag>;
      },
      filters: [
        { text: 'Student', value: UserRole.Student },
        { text: 'Attendant', value: UserRole.Attendant },
        { text: 'Admin', value: UserRole.Admin },
      ],
      onFilter: (value: any, record: any) => record.role === value,
    },
    {
      title: 'Status',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (isActive: boolean) =>
        isActive ? (
          <Tag icon={<CheckCircleOutlined />} color="success">
            Active
          </Tag>
        ) : (
          <Tag icon={<StopOutlined />} color="error">
            Inactive
          </Tag>
        ),
      filters: [
        { text: 'Active', value: true },
        { text: 'Inactive', value: false },
      ],
      onFilter: (value: any, record: any) => record.isActive === value,
    },
    {
      title: 'Created At',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => formatDateTime(date),
      sorter: (a: any, b: any) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    },
    {
      title: 'Last Login',
      dataIndex: 'lastLoginAt',
      key: 'lastLoginAt',
      render: (date?: string) => (date ? formatDateTime(date) : '-'),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: any) => (
        <Space>
          <Button
            size="small"
            type={record.isActive ? 'default' : 'primary'}
            onClick={() => handleToggleStatus(record.id, record.isActive)}
            loading={updateStatusMutation.isPending}
          >
            {record.isActive ? 'Deactivate' : 'Activate'}
          </Button>
        </Space>
      ),
    },
  ];

  if (isLoading) return <LoadingSpinner />;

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
          User Management
        </Title>
        <Button
          type="primary"
          icon={<UserAddOutlined />}
          onClick={() => setAttendantModalVisible(true)}
        >
          Create Attendant
        </Button>
      </div>

      <Card>
        <div style={{ marginBottom: 16 }}>
          <Space>
            <Text strong>Filter by Role:</Text>
            <Select
              style={{ width: 200 }}
              placeholder="All Roles"
              allowClear
              value={roleFilter}
              onChange={setRoleFilter}
            >
              <Select.Option value={UserRole.Student}>Student</Select.Option>
              <Select.Option value={UserRole.Attendant}>Attendant</Select.Option>
              <Select.Option value={UserRole.Admin}>Admin</Select.Option>
            </Select>
          </Space>
        </div>

        {users.length > 0 ? (
          <Table
            dataSource={users}
            columns={columns}
            rowKey="id"
            pagination={{
              current: page,
              pageSize: pageSize,
              total: pagination?.totalCount || users.length,
              showTotal: (total) => `Total ${total} users`,
              onChange: (newPage) => setPage(newPage),
            }}
          />
        ) : (
          <EmptyState
            message="No Users Found"
            description="No users matching the selected criteria"
          />
        )}
      </Card>

      {/* Create Attendant Modal */}
      <Modal
        title="Create Attendant"
        open={attendantModalVisible}
        onOk={handleCreateAttendant}
        onCancel={() => {
          setAttendantModalVisible(false);
          form.resetFields();
        }}
        confirmLoading={createAttendantMutation.isPending}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="fullName"
            label="Full Name"
            rules={[{ required: true, message: 'Please enter full name' }]}
          >
            <Input placeholder="John Doe" />
          </Form.Item>

          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Please enter email' },
              { type: 'email', message: 'Please enter a valid email' },
            ]}
          >
            <Input placeholder="john.doe@example.com" />
          </Form.Item>

          <Form.Item
            name="password"
            label="Password"
            rules={[
              { required: true, message: 'Please enter password' },
              { min: 8, message: 'Password must be at least 8 characters' },
            ]}
          >
            <Input.Password placeholder="Enter password" />
          </Form.Item>

          <Form.Item
            name="attendantId"
            label="Attendant ID"
            rules={[{ required: true, message: 'Please enter attendant ID' }]}
          >
            <Input placeholder="ATT001" />
          </Form.Item>

          <Form.Item
            name="shift"
            label="Shift"
            rules={[{ required: true, message: 'Please select shift' }]}
          >
            <Select placeholder="Select shift">
              <Select.Option value="Morning">Morning (6 AM - 2 PM)</Select.Option>
              <Select.Option value="Afternoon">Afternoon (2 PM - 10 PM)</Select.Option>
              <Select.Option value="Night">Night (10 PM - 6 AM)</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item name="assignedZone" label="Assigned Zone">
            <Input placeholder="Zone A, Zone B, etc." />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Users;
