import React, { useState } from 'react';
import { Badge, Dropdown, List, Typography, Button, Space, Empty, Spin } from 'antd';
import { BellOutlined, CheckOutlined, DeleteOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { notificationApi, type Notification } from '@/api/notification.api';
import { formatDateTime } from '@/utils/formatters';

const { Text, Paragraph } = Typography;

const NotificationBell: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  // Fetch unread count
  const { data: unreadData } = useQuery({
    queryKey: ['notifications-unread-count'],
    queryFn: notificationApi.getUnreadCount,
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  // Fetch recent notifications
  const { data: notifications, isLoading } = useQuery({
    queryKey: ['notifications-recent'],
    queryFn: () => notificationApi.getNotifications(1, 5),
    enabled: open,
  });

  // Mark as read mutation
  const markAsReadMutation = useMutation({
    mutationFn: notificationApi.markAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications-unread-count'] });
      queryClient.invalidateQueries({ queryKey: ['notifications-recent'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  // Mark all as read mutation
  const markAllAsReadMutation = useMutation({
    mutationFn: notificationApi.markAllAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications-unread-count'] });
      queryClient.invalidateQueries({ queryKey: ['notifications-recent'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.isRead) {
      markAsReadMutation.mutate(notification.id);
    }
    setOpen(false);
    
    // Navigate based on notification type
    if (notification.relatedEntityType === 'Reservation') {
      navigate('/student/reservations');
    } else if (notification.relatedEntityType === 'Penalty') {
      navigate('/student/penalties');
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'ReservationConfirmed':
        return '✅';
      case 'ReservationCancelled':
        return '❌';
      case 'ReservationReminder':
        return '⏰';
      case 'PenaltyIssued':
        return '⚠️';
      case 'PenaltyWaived':
        return '🎉';
      case 'PenaltyPaid':
        return '💰';
      default:
        return '📢';
    }
  };

  const dropdownContent = (
    <div style={{ 
      width: 360, 
      maxHeight: 400, 
      overflow: 'auto',
      background: '#fff',
      borderRadius: 8,
      boxShadow: '0 6px 16px 0 rgba(0, 0, 0, 0.08), 0 3px 6px -4px rgba(0, 0, 0, 0.12), 0 9px 28px 8px rgba(0, 0, 0, 0.05)'
    }}>
      <div style={{ 
        padding: '12px 16px', 
        borderBottom: '1px solid #f0f0f0',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <Text strong style={{ fontSize: 16 }}>Notifications</Text>
        {(unreadData?.count ?? 0) > 0 && (
          <Button 
            type="link" 
            size="small"
            icon={<CheckOutlined />}
            onClick={() => markAllAsReadMutation.mutate()}
            loading={markAllAsReadMutation.isPending}
          >
            Mark all read
          </Button>
        )}
      </div>
      
      {isLoading ? (
        <div style={{ padding: 40, textAlign: 'center' }}>
          <Spin />
        </div>
      ) : notifications && notifications.length > 0 ? (
        <List
          dataSource={notifications}
          renderItem={(item) => (
            <List.Item
              style={{ 
                padding: '12px 16px',
                cursor: 'pointer',
                background: item.isRead ? '#fff' : '#f6ffed',
                borderBottom: '1px solid #f0f0f0'
              }}
              onClick={() => handleNotificationClick(item)}
            >
              <List.Item.Meta
                avatar={<span style={{ fontSize: 20 }}>{getNotificationIcon(item.type)}</span>}
                title={
                  <Space>
                    <Text strong={!item.isRead}>{item.title}</Text>
                    {!item.isRead && (
                      <Badge status="processing" />
                    )}
                  </Space>
                }
                description={
                  <>
                    <Paragraph 
                      ellipsis={{ rows: 2 }} 
                      style={{ margin: 0, fontSize: 12, color: '#666' }}
                    >
                      {item.message}
                    </Paragraph>
                    <Text type="secondary" style={{ fontSize: 11 }}>
                      {formatDateTime(item.createdAt)}
                    </Text>
                  </>
                }
              />
            </List.Item>
          )}
        />
      ) : (
        <Empty 
          description="No notifications" 
          style={{ padding: 40 }}
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        />
      )}
      
      <div style={{ 
        padding: '8px 16px', 
        borderTop: '1px solid #f0f0f0',
        textAlign: 'center'
      }}>
        <Button 
          type="link" 
          onClick={() => {
            setOpen(false);
            navigate('/notifications');
          }}
        >
          View All Notifications
        </Button>
      </div>
    </div>
  );

  return (
    <Dropdown
      dropdownRender={() => dropdownContent}
      trigger={['click']}
      open={open}
      onOpenChange={setOpen}
      placement="bottomRight"
    >
      <Badge count={unreadData?.count ?? 0} size="small" offset={[-2, 2]}>
        <Button 
          type="text" 
          icon={<BellOutlined style={{ fontSize: 20 }} />}
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            width: 40,
            height: 40
          }}
        />
      </Badge>
    </Dropdown>
  );
};

export default NotificationBell;

