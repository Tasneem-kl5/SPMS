import React, { useState } from 'react';
import {
  Card,
  Table,
  Button,
  Modal,
  Space,
  Input,
  Select,
  message,
  Typography,
  Tag,
  Drawer,
} from 'antd';
import {
  EyeOutlined,
  DeleteOutlined,
  DownloadOutlined,
  QrcodeOutlined,
} from '@ant-design/icons';
import { QRCodeSVG } from 'qrcode.react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useReservations } from '@/hooks/useReservations';
import type { ReservationResponseDto } from '@/types/reservation.types';
import { ReservationStatus } from '@/types/common.types';
import { formatDateTime } from '@/utils/formatters';
import StatusBadge from '@/components/Common/StatusBadge';
import LoadingSpinner from '@/components/Common/LoadingSpinner';
import EmptyState from '@/components/Common/EmptyState';
import { ROUTES } from '@/utils/constants';
import { useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;
const { TextArea } = Input;

const MyReservations: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { reservations, isLoading, cancelReservation, isCancelling } = useReservations();
  
  const [cancelModalVisible, setCancelModalVisible] = useState(false);
  const [detailDrawerVisible, setDetailDrawerVisible] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState<ReservationResponseDto | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [statusFilter, setStatusFilter] = useState<ReservationStatus | undefined>();

  const handleCancelClick = (reservation: ReservationResponseDto) => {
    setSelectedReservation(reservation);
    setCancelModalVisible(true);
  };

  const handleConfirmCancel = () => {
    if (!selectedReservation) return;

    cancelReservation(
      { id: selectedReservation.id, reason: cancelReason },
      {
        onSuccess: () => {
          setCancelModalVisible(false);
          setCancelReason('');
          setSelectedReservation(null);
        },
      }
    );
  };

  const handleViewDetails = (reservation: ReservationResponseDto) => {
    setSelectedReservation(reservation);
    setDetailDrawerVisible(true);
  };

  const downloadQRCode = (reservation: ReservationResponseDto) => {
    const svgElement = document.getElementById(`qr-${reservation.id}`);
    if (svgElement) {
      // Get SVG dimensions
      const svgRect = svgElement.getBoundingClientRect();
      const width = svgRect.width || 200;
      const height = svgRect.height || 200;
      
      // Clone SVG and set explicit dimensions
      const clonedSvg = svgElement.cloneNode(true) as SVGElement;
      clonedSvg.setAttribute('width', String(width));
      clonedSvg.setAttribute('height', String(height));
      
      // Get SVG data
      const svgData = new XMLSerializer().serializeToString(clonedSvg);
      const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
      
      // Create an image from the SVG
      const img = new Image();
      const url = URL.createObjectURL(svgBlob);
      
      img.onload = () => {
        // Create a canvas and draw the image
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        
        if (ctx) {
          // Fill with white background
          ctx.fillStyle = 'white';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, width, height);
          
          // Download as PNG
          const pngUrl = canvas.toDataURL('image/png');
          const link = document.createElement('a');
          link.download = `reservation-${reservation.reservationId}.png`;
          link.href = pngUrl;
          link.click();
        }
        
        URL.revokeObjectURL(url);
      };
      
      img.src = url;
    }
  };

  const columns = [
    {
      title: 'Reservation ID',
      dataIndex: 'reservationId',
      key: 'reservationId',
      width: 150,
    },
    {
      title: 'Slot Location',
      dataIndex: 'slotLocation',
      key: 'slotLocation',
    },
    {
      title: 'Start Time',
      dataIndex: 'startTime',
      key: 'startTime',
      render: (date: string) => formatDateTime(date),
    },
    {
      title: 'End Time',
      dataIndex: 'endTime',
      key: 'endTime',
      render: (date: string) => formatDateTime(date),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: number) => <StatusBadge status={status} type="reservation" />,
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: ReservationResponseDto) => (
        <Space>
          <Button
            size="small"
            icon={<EyeOutlined />}
            onClick={() => handleViewDetails(record)}
          >
            Details
          </Button>
          {(record.status === ReservationStatus.Pending ||
            record.status === ReservationStatus.Confirmed) && (
            <Button
              size="small"
              danger
              icon={<DeleteOutlined />}
              onClick={() => handleCancelClick(record)}
            >
              Cancel
            </Button>
          )}
        </Space>
      ),
    },
  ];

  const filteredReservations = reservations?.filter((r) => 
    statusFilter === undefined || r.status === statusFilter
  ) || [];

  if (isLoading) return <LoadingSpinner />;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title level={2} style={{ margin: 0 }}>My Reservations</Title>
        <Button type="primary" onClick={() => navigate(ROUTES.BOOK_PARKING)}>
          Book New Parking
        </Button>
      </div>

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
              <Select.Option value={ReservationStatus.Pending}>Pending</Select.Option>
              <Select.Option value={ReservationStatus.Confirmed}>Confirmed</Select.Option>
              <Select.Option value={ReservationStatus.Active}>Active</Select.Option>
              <Select.Option value={ReservationStatus.Completed}>Completed</Select.Option>
              <Select.Option value={ReservationStatus.Cancelled}>Cancelled</Select.Option>
              <Select.Option value={ReservationStatus.NoShow}>No Show</Select.Option>
            </Select>
          </Space>
        </div>

        {filteredReservations.length > 0 ? (
          <Table
            dataSource={filteredReservations}
            columns={columns}
            rowKey="id"
            pagination={{
              pageSize: 10,
              showTotal: (total) => `Total ${total} reservations`,
            }}
          />
        ) : (
          <EmptyState
            message="No Reservations Found"
            description="You don't have any reservations matching the selected filter"
            actionButton={{
              text: 'Book Parking',
              onClick: () => navigate(ROUTES.BOOK_PARKING),
            }}
          />
        )}
      </Card>

      {/* Cancel Modal */}
      <Modal
        title="Cancel Reservation"
        open={cancelModalVisible}
        onOk={handleConfirmCancel}
        onCancel={() => {
          setCancelModalVisible(false);
          setCancelReason('');
        }}
        confirmLoading={isCancelling}
        okText="Confirm Cancellation"
        okButtonProps={{ danger: true }}
      >
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          <Text>Are you sure you want to cancel this reservation?</Text>
          <div>
            <Text strong>Reservation ID: </Text>
            <Text>{selectedReservation?.reservationId}</Text>
          </div>
          <div>
            <Text strong>Slot: </Text>
            <Text>{selectedReservation?.slotLocation}</Text>
          </div>
          <div>
            <Text type="warning">
              Note: Reservations can only be cancelled up to 60 minutes before the start time.
            </Text>
          </div>
          <div>
            <Text>Reason (Optional):</Text>
            <TextArea
              rows={3}
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Enter cancellation reason..."
            />
          </div>
        </Space>
      </Modal>

      {/* Details Drawer */}
      <Drawer
        title="Reservation Details"
        placement="right"
        width={400}
        onClose={() => setDetailDrawerVisible(false)}
        open={detailDrawerVisible}
      >
        {selectedReservation && (
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <div style={{ textAlign: 'center' }}>
              <QRCodeSVG
                id={`qr-${selectedReservation.id}`}
                value={selectedReservation.qrCode || selectedReservation.reservationId}
                size={200}
                level="H"
              />
              <div style={{ marginTop: 16 }}>
                <Button
                  icon={<DownloadOutlined />}
                  onClick={() => downloadQRCode(selectedReservation)}
                >
                  Download QR Code
                </Button>
              </div>
            </div>

            <div>
              <Text type="secondary">Reservation ID</Text>
              <div><Text strong>{selectedReservation.reservationId}</Text></div>
            </div>

            <div>
              <Text type="secondary">Slot Location</Text>
              <div><Text strong>{selectedReservation.slotLocation}</Text></div>
            </div>

            <div>
              <Text type="secondary">Start Time</Text>
              <div><Text strong>{formatDateTime(selectedReservation.startTime)}</Text></div>
            </div>

            <div>
              <Text type="secondary">End Time</Text>
              <div><Text strong>{formatDateTime(selectedReservation.endTime)}</Text></div>
            </div>

            <div>
              <Text type="secondary">Status</Text>
              <div><StatusBadge status={selectedReservation.status} type="reservation" /></div>
            </div>

            <div>
              <Text type="secondary">Created At</Text>
              <div><Text>{formatDateTime(selectedReservation.createdAt)}</Text></div>
            </div>

            {selectedReservation.isVerified && (
              <div>
                <Tag color="success" icon={<QrcodeOutlined />}>
                  Verified
                </Tag>
              </div>
            )}
          </Space>
        )}
      </Drawer>
    </div>
  );
};

export default MyReservations;
