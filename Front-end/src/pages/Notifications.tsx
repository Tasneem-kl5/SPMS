import React, { useState } from 'react';
import { 
  Card, 
  List, 
  Typography, 
  Button, 
  Space, 
  Empty, 
  Tag, 
  Popconfirm,
  Tabs,
  message 
} from 'antd';
import { 
  CheckOutlined, 
  DeleteOutlined, 
  BellOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  WarningOutlined,
  SmileOutlined,
  DollarOutlined
} from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationApi, type Notification } from '@/api/notification.api';
import { formatDateTime } from '@/utils/formatters';
import LoadingSpinner from '@/components/Common/LoadingSpinner';

const { Title, Text, Paragraph } = Typography;

const Notifications: React.FC = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  // Fetch notifications
  const { data: notifications, isLoading } = useQuery({
    queryKey: ['notifications', page],
    queryFn: () => notificationApi.getNotifications(page, 20),
  });

  // Fetch unread count
  const { data: unreadData } = useQuery({
    queryKey: ['notifications-unread-count'],
    queryFn: notificationApi.getUnreadCount,
  });

  // Mark as read mutation
  const markAsReadMutation = useMutation({
    mutationFn: notificationApi.markAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['notifications-unread-count'] });
      queryClient.invalidateQueries({ queryKey: ['notifications-recent'] });
    },
  });

  // Mark all as read mutation
  const markAllAsReadMutation = useMutation({
    mutationFn: notificationApi.markAllAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['notifications-unread-count'] });
      queryClient.invalidateQueries({ queryKey: ['notifications-recent'] });
      message.success('All notifications marked as read');
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: notificationApi.deleteNotification,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['notifications-unread-count'] });
      queryClient.invalidateQueries({ queryKey: ['notifications-recent'] });
      message.success('Notification deleted');
    },
  });

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'ReservationConfirmed':
        return <CheckCircleOutlined style={{ color: '#52c41a', fontSize: 24 }} />;
      case 'ReservationCancelled':
        return <CloseCircleOutlined style={{ color: '#ff4d4f', fontSize: 24 }} />;
      case 'ReservationReminder':
        return <ClockCircleOutlined style={{ color: '#1890ff', fontSize: 24 }} />;
      case 'PenaltyIssued':
        return <WarningOutlined style={{ color: '#faad14', fontSize: 24 }} />;
      case 'PenaltyWaived':
        return <SmileOutlined style={{ color: '#52c41a', fontSize: 24 }} />;
      case 'PenaltyPaid':
        return <DollarOutlined style={{ color: '#52c41a', fontSize: 24 }} />;
      default:
        return <BellOutlined style={{ color: '#1890ff', fontSize: 24 }} />;
    }
  };

  const getNotificationTypeTag = (type: string) => {
    const typeConfig: Record<string, { color: string; label: string }> = {
      ReservationConfirmed: { color: 'success', label: 'Reservation Confirmed' },
      ReservationCancelled: { color: 'error', label: 'Reservation Cancelled' },
      ReservationReminder: { color: 'processing', label: 'Reminder' },
      PenaltyIssued: { color: 'warning', label: 'Penalty Issued' },
      PenaltyWaived: { color: 'success', label: 'Penalty Waived' },
      PenaltyPaid: { color: 'success', label: 'Payment Confirmed' },
      General: { color: 'default', label: 'General' },
    };
    
    const config = typeConfig[type] || { color: 'default', label: type };
    return <Tag color={config.color}>{config.label}</Tag>;
  };

  const filteredNotifications = notifications?.filter(n => 
    filter === 'all' ? true : !n.isRead
  ) || [];

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: 24 
      }}>
        <Title level={2} style={{ margin: 0 }}>
          <BellOutlined style={{ marginRight: 12 }} />
          Notifications
        </Title>
        {(unreadData?.count ?? 0) > 0 && (
          <Button
            type="primary"
            icon={<CheckOutlined />}
            onClick={() => markAllAsReadMutation.mutate()}
            loading={markAllAsReadMutation.isPending}
          >
            Mark All as Read
          </Button>
        )}
      </div>

      <Card>
        <Tabs
          activeKey={filter}
          onChange={(key) => setFilter(key as 'all' | 'unread')}
          items={[
            {
              key: 'all',
              label: `All Notifications`,
            },
            {
              key: 'unread',
              label: (
                <Space>
                  Unread
                  {(unreadData?.count ?? 0) > 0 && (
                    <Tag color="red">{unreadData?.count}</Tag>
                  )}
                </Space>
              ),
            },
          ]}
        />

        {filteredNotifications.length > 0 ? (
          <List
            itemLayout="horizontal"
            dataSource={filteredNotifications}
            pagination={{
              current: page,
              pageSize: 20,
              onChange: setPage,
              showSizeChanger: false,
            }}
            renderItem={(item) => (
              <List.Item
                style={{
                  background: item.isRead ? 'transparent' : '#f6ffed',
                  padding: '16px',
                  marginBottom: 8,
                  borderRadius: 8,
                  border: item.isRead ? '1px solid #f0f0f0' : '1px solid #b7eb8f',
                }}
                actions={[
                  !item.isRead && (
                    <Button
                      key="read"
                      type="text"
                      icon={<CheckOutlined />}
                      onClick={() => markAsReadMutation.mutate(item.id)}
                      loading={markAsReadMutation.isPending}
                    >
                      Mark Read
                    </Button>
                  ),
                  <Popconfirm
                    key="delete"
                    title="Delete this notification?"
                    onConfirm={() => deleteMutation.mutate(item.id)}
                    okText="Yes"
                    cancelText="No"
                  >
                    <Button
                      type="text"
                      danger
                      icon={<DeleteOutlined />}
                      loading={deleteMutation.isPending}
                    >
                      Delete
                    </Button>
                  </Popconfirm>,
                ].filter(Boolean)}
              >
                <List.Item.Meta
                  avatar={
                    <div style={{ 
                      width: 48, 
                      height: 48, 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      background: '#f5f5f5',
                      borderRadius: '50%'
                    }}>
                      {getNotificationIcon(item.type)}
                    </div>
                  }
                  title={
                    <Space>
                      <Text strong style={{ fontSize: 16 }}>{item.title}</Text>
                      {getNotificationTypeTag(item.type)}
                      {!item.isRead && <Tag color="blue">New</Tag>}
                    </Space>
                  }
                  description={
                    <div>
                      <Paragraph 
                        style={{ 
                          margin: '8px 0', 
                          whiteSpace: 'pre-line',
                          color: '#666' 
                        }}
                      >
                        {item.message}
                      </Paragraph>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        {formatDateTime(item.createdAt)}
                      </Text>
                    </div>
                  }
                />
              </List.Item>
            )}
          />
        ) : (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={
              filter === 'unread' 
                ? "No unread notifications" 
                : "No notifications yet"
            }
            style={{ padding: 60 }}
          />
        )}
      </Card>
    </div>
  );
};

export default Notifications;

