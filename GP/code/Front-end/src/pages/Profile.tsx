import React, { useState } from 'react';
import {
  Card,
  Form,
  Input,
  Button,
  Space,
  Typography,
  Descriptions,
  Modal,
  message,
  Tag,
} from 'antd';
import { EditOutlined, UserOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { authApi } from '@/api/auth.api';
import { useAuth } from '@/hooks/useAuth';
import { formatDateTime, getRoleName } from '@/utils/formatters';
import { UserRole } from '@/types/common.types';
import LoadingSpinner from '@/components/Common/LoadingSpinner';

const { Title, Text } = Typography;

const Profile: React.FC = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [form] = Form.useForm();

  // Fetch profile
  const { data: profile, isLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: authApi.getProfile,
  });

  // Update profile mutation
  const updateMutation = useMutation({
    mutationFn: authApi.updateProfile,
    onSuccess: () => {
      message.success('Profile updated successfully');
      setEditModalVisible(false);
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.message || 'Failed to update profile');
    },
  });

  const handleEdit = () => {
    form.setFieldsValue({
      fullName: profile?.fullName,
      phoneNumber: profile?.roleData?.phoneNumber,
    });
    setEditModalVisible(true);
  };

  const handleUpdate = () => {
    form.validateFields().then((values) => {
      updateMutation.mutate(values);
    });
  };

  if (isLoading) return <LoadingSpinner />;

  const getRoleColor = (role: UserRole) => {
    const colors: { [key: number]: string } = {
      [UserRole.Admin]: 'red',
      [UserRole.Attendant]: 'purple',
      [UserRole.Student]: 'blue',
    };
    return colors[role] || 'default';
  };

  const roleName = profile?.role !== undefined ? getRoleName(profile.role) : '';

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 24,
        }}
      >
        <Title level={2} style={{ margin: 0 }}>
          <UserOutlined /> My Profile
        </Title>
        <Button type="primary" icon={<EditOutlined />} onClick={handleEdit}>
          Edit Profile
        </Button>
      </div>

      {/* Basic Information */}
      <Card title="Basic Information" style={{ marginBottom: 24 }}>
        <Descriptions column={1}>
          <Descriptions.Item label="Full Name">
            <Text strong>{profile?.fullName}</Text>
          </Descriptions.Item>
          <Descriptions.Item label="Email">
            <Text>{profile?.email}</Text>
          </Descriptions.Item>
          <Descriptions.Item label="Role">
            <Tag color={getRoleColor(profile?.role ?? UserRole.Student)}>{roleName}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Account Created">
            {formatDateTime(profile?.createdAt || '')}
          </Descriptions.Item>
          {profile?.lastLoginAt && (
            <Descriptions.Item label="Last Login">
              {formatDateTime(profile.lastLoginAt)}
            </Descriptions.Item>
          )}
        </Descriptions>
      </Card>

      {/* Role-Specific Information */}
      {profile?.roleData && (
        <Card
          title={`${roleName} Information`}
          style={{ marginBottom: 24 }}
        >
          <Descriptions column={1}>
            {profile.role === UserRole.Student && (
              <>
                <Descriptions.Item label="Student ID">
                  {profile.roleData.studentId}
                </Descriptions.Item>
                <Descriptions.Item label="Vehicle Number">
                  {profile.roleData.vehicleNumber}
                </Descriptions.Item>
                <Descriptions.Item label="Vehicle Model">
                  {profile.roleData.vehicleModel}
                </Descriptions.Item>
                <Descriptions.Item label="Vehicle Color">
                  {profile.roleData.vehicleColor}
                </Descriptions.Item>
              </>
            )}
            {profile.role === UserRole.Attendant && (
              <>
                <Descriptions.Item label="Attendant ID">
                  {profile.roleData.attendantId}
                </Descriptions.Item>
                <Descriptions.Item label="Shift">
                  {profile.roleData.shift}
                </Descriptions.Item>
                {profile.roleData.assignedZone && (
                  <Descriptions.Item label="Assigned Zone">
                    {profile.roleData.assignedZone}
                  </Descriptions.Item>
                )}
                {profile.roleData.hireDate && (
                  <Descriptions.Item label="Hire Date">
                    {formatDateTime(profile.roleData.hireDate)}
                  </Descriptions.Item>
                )}
              </>
            )}
            {profile.role === UserRole.Admin && (
              <>
                <Descriptions.Item label="Admin ID">
                  {profile.roleData.adminId}
                </Descriptions.Item>
                <Descriptions.Item label="Department">
                  {profile.roleData.department || 'Parking Management'}
                </Descriptions.Item>
              </>
            )}
            {profile.roleData.phoneNumber && (
              <Descriptions.Item label="Phone Number">
                {profile.roleData.phoneNumber}
              </Descriptions.Item>
            )}
          </Descriptions>
        </Card>
      )}

      {/* Edit Profile Modal */}
      <Modal
        title="Edit Profile"
        open={editModalVisible}
        onOk={handleUpdate}
        onCancel={() => setEditModalVisible(false)}
        confirmLoading={updateMutation.isPending}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="fullName"
            label="Full Name"
            rules={[{ required: true, message: 'Please enter your full name' }]}
          >
            <Input placeholder="John Doe" />
          </Form.Item>

          <Form.Item
            name="phoneNumber"
            label="Phone Number"
          >
            <Input placeholder="+962 79 1234567" />
          </Form.Item>

          <Text type="secondary" style={{ fontSize: 12 }}>
            Note: To change your email or role-specific information, please contact the administrator.
          </Text>
        </Form>
      </Modal>
    </div>
  );
};

export default Profile;
