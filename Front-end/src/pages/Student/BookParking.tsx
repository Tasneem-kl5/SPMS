import React, { useState } from 'react';
import {
  Card,
  Row,
  Col,
  DatePicker,
  Select,
  Radio,
  Button,
  Typography,
  Space,
  Modal,
  message,
  Divider,
  Segmented,
} from 'antd';
import { 
  CarOutlined, 
  EnvironmentOutlined, 
  ClockCircleOutlined,
  UnorderedListOutlined,
  AppstoreOutlined
} from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import dayjs, { Dayjs } from 'dayjs';
import { QRCodeSVG } from 'qrcode.react';
import { reservationApi } from '@/api/reservation.api';
import { parkingSlotApi } from '@/api/parkingSlot.api';
import type { ParkingSlotDto } from '@/types/reservation.types';
import { ParkingSlotType } from '@/types/common.types';
import LoadingSpinner from '@/components/Common/LoadingSpinner';
import EmptyState from '@/components/Common/EmptyState';
import { formatDateTime } from '@/utils/formatters';
import InteractiveParkingMap from '@/components/ParkingMap/InteractiveParkingMap';

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

type ViewMode = 'list' | 'map';

const BookParking: React.FC = () => {
  const queryClient = useQueryClient();
  const [startTime, setStartTime] = useState<Dayjs | null>(null);
  const [endTime, setEndTime] = useState<Dayjs | null>(null);
  const [slotType, setSlotType] = useState<ParkingSlotType | undefined>();
  const [selectedSlot, setSelectedSlot] = useState<ParkingSlotDto | null>(null);
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const [qrModalVisible, setQRModalVisible] = useState(false);
  const [createdReservation, setCreatedReservation] = useState<any>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('map');

  // Fetch available slots
  const { data: availableSlots, isLoading, refetch } = useQuery({
    queryKey: ['available-slots', startTime?.toISOString(), endTime?.toISOString()],
    queryFn: () =>
      reservationApi.getAvailableSlots(
        startTime!.toISOString(),
        endTime!.toISOString()
      ),
    enabled: false, // Manual trigger
  });

  // Create reservation mutation
  const createMutation = useMutation({
    mutationFn: reservationApi.createReservation,
    onSuccess: (data) => {
      message.success('Reservation created successfully!');
      setCreatedReservation(data);
      setConfirmModalVisible(false);
      setQRModalVisible(true);
      queryClient.invalidateQueries({ queryKey: ['my-reservations'] });
      queryClient.invalidateQueries({ queryKey: ['notifications-unread-count'] });
      // Reset form
      setStartTime(null);
      setEndTime(null);
      setSlotType(undefined);
      setSelectedSlot(null);
    },
    onError: (error: any) => {
      message.error(error.response?.data?.message || 'Failed to create reservation');
    },
  });

  const handleSearch = () => {
    if (!startTime || !endTime) {
      message.warning('Please select start and end time');
      return;
    }

    if (endTime.isBefore(startTime)) {
      message.error('End time must be after start time');
      return;
    }

    refetch();
  };

  const handleBookSlot = (slot: ParkingSlotDto) => {
    setSelectedSlot(slot);
    setConfirmModalVisible(true);
  };

  const handleConfirmBooking = () => {
    if (!selectedSlot || !startTime || !endTime) return;

    createMutation.mutate({
      parkingSlotId: selectedSlot.id,
      startTime: startTime.toISOString(),
      endTime: endTime.toISOString(),
    });
  };

  const downloadQRCode = () => {
    const canvas = document.getElementById('qr-code') as HTMLCanvasElement;
    if (canvas) {
      const url = canvas.toDataURL();
      const link = document.createElement('a');
      link.download = `reservation-${createdReservation?.reservationId}.png`;
      link.href = url;
      link.click();
    }
  };

  const filteredSlots = availableSlots?.filter((slot) => 
    slotType === undefined || slot.type === slotType
  ) || [];

  return (
    <div>
      <Title level={2}>Book Parking</Title>

      {/* Search Filters */}
      <Card style={{ marginBottom: 24 }}>
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div>
            <Text strong>Select Time Range</Text>
            <div style={{ marginTop: 8 }}>
              <Space direction="vertical" style={{ width: '100%' }}>
                <DatePicker
                  showTime
                  format="YYYY-MM-DD HH:mm"
                  placeholder="Start Time"
                  value={startTime}
                  onChange={(date) => setStartTime(date)}
                  disabledDate={(current) => current && current < dayjs().startOf('day')}
                  style={{ width: '100%' }}
                />
                <DatePicker
                  showTime
                  format="YYYY-MM-DD HH:mm"
                  placeholder="End Time"
                  value={endTime}
                  onChange={(date) => setEndTime(date)}
                  disabledDate={(current) => current && current < dayjs().startOf('day')}
                  style={{ width: '100%' }}
                />
              </Space>
            </div>
          </div>

          <div>
            <Text strong>Slot Type (Optional)</Text>
            <div style={{ marginTop: 8 }}>
              <Radio.Group
                value={slotType}
                onChange={(e) => setSlotType(e.target.value)}
              >
                <Radio.Button value={undefined}>All</Radio.Button>
                <Radio.Button value={ParkingSlotType.Standard}>Standard</Radio.Button>
                <Radio.Button value={ParkingSlotType.Handicap}>Handicap</Radio.Button>
                <Radio.Button value={ParkingSlotType.EVCharging}>EV Charging</Radio.Button>
              </Radio.Group>
            </div>
          </div>

          <Button
            type="primary"
            size="large"
            block
            onClick={handleSearch}
            loading={isLoading}
            icon={<CarOutlined />}
          >
            Search Available Slots
          </Button>
        </Space>
      </Card>

      {/* View Toggle and Results */}
      {availableSlots !== undefined && (
        <>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            marginBottom: 16 
          }}>
            <Title level={4} style={{ margin: 0 }}>
              Available Slots ({filteredSlots.length})
            </Title>
            <Segmented
              value={viewMode}
              onChange={(value) => setViewMode(value as ViewMode)}
              options={[
                {
                  value: 'map',
                  icon: <AppstoreOutlined />,
                  label: 'Map View',
                },
                {
                  value: 'list',
                  icon: <UnorderedListOutlined />,
                  label: 'List View',
                },
              ]}
            />
          </div>

          {isLoading ? (
            <LoadingSpinner />
          ) : filteredSlots.length > 0 ? (
            viewMode === 'map' ? (
              /* Map View */
              <InteractiveParkingMap
                availableSlots={filteredSlots}
                selectedSlot={selectedSlot}
                onSlotSelect={handleBookSlot}
                startTime={startTime?.toISOString()}
                endTime={endTime?.toISOString()}
              />
            ) : (
              /* List View */
              <Row gutter={[16, 16]}>
                {filteredSlots.map((slot) => (
                  <Col xs={24} sm={12} lg={8} key={slot.id}>
                    <Card
                      hoverable
                      style={{
                        borderColor: selectedSlot?.id === slot.id ? '#1890ff' : undefined,
                        borderWidth: selectedSlot?.id === slot.id ? 2 : 1,
                      }}
                      actions={[
                        <Button
                          type="primary"
                          onClick={() => handleBookSlot(slot)}
                          block
                        >
                          Book This Slot
                        </Button>,
                      ]}
                    >
                      <Space direction="vertical" size="small" style={{ width: '100%' }}>
                        <Title level={4} style={{ margin: 0 }}>
                          Slot {slot.slotId}
                        </Title>
                        <Text type="secondary">
                          <EnvironmentOutlined /> {slot.parkingLotName}
                        </Text>
                        <Divider style={{ margin: '8px 0' }} />
                        <div>
                          <Text strong>Location: </Text>
                          <Text>{slot.location}</Text>
                        </div>
                        <div>
                          <Text strong>Floor: </Text>
                          <Text>{slot.floor}</Text>
                        </div>
                        <div>
                          <Text strong>Section: </Text>
                          <Text>{slot.section}</Text>
                        </div>
                        <div>
                          <Text strong>Type: </Text>
                          <Text>
                            {slot.type === ParkingSlotType.Standard && 'Standard'}
                            {slot.type === ParkingSlotType.Handicap && 'Handicap'}
                            {slot.type === ParkingSlotType.EVCharging && 'EV Charging'}
                          </Text>
                        </div>
                      </Space>
                    </Card>
                  </Col>
                ))}
              </Row>
            )
          ) : (
            <EmptyState
              message="No Available Slots"
              description="No parking slots available for the selected time range. Try adjusting your search criteria."
            />
          )}
        </>
      )}

      {/* Confirmation Modal */}
      <Modal
        title="Confirm Booking"
        open={confirmModalVisible}
        onOk={handleConfirmBooking}
        onCancel={() => setConfirmModalVisible(false)}
        confirmLoading={createMutation.isPending}
        okText="Confirm Booking"
      >
        {selectedSlot && (
          <Space direction="vertical" size="middle" style={{ width: '100%' }}>
            <div>
              <Text strong>Slot: </Text>
              <Text>{selectedSlot.slotId}</Text>
            </div>
            <div>
              <Text strong>Parking Lot: </Text>
              <Text>{selectedSlot.parkingLotName}</Text>
            </div>
            <div>
              <Text strong>Location: </Text>
              <Text>{selectedSlot.location}</Text>
            </div>
            <Divider />
            <div>
              <Text strong>Start Time: </Text>
              <Text>{startTime?.format('YYYY-MM-DD HH:mm')}</Text>
            </div>
            <div>
              <Text strong>End Time: </Text>
              <Text>{endTime?.format('YYYY-MM-DD HH:mm')}</Text>
            </div>
            <Divider />
            <Text type="warning">
              Please note: Reservations can be cancelled up to 60 minutes before the start time.
            </Text>
          </Space>
        )}
      </Modal>

      {/* QR Code Modal */}
      <Modal
        title="Reservation Successful!"
        open={qrModalVisible}
        onCancel={() => setQRModalVisible(false)}
        footer={[
          <Button key="download" type="primary" onClick={downloadQRCode}>
            Download QR Code
          </Button>,
          <Button key="close" onClick={() => setQRModalVisible(false)}>
            Close
          </Button>,
        ]}
      >
        {createdReservation && (
          <Space direction="vertical" size="large" style={{ width: '100%', textAlign: 'center' }}>
            <div>
              <QRCodeSVG
                id="qr-code"
                value={createdReservation.qrCode || createdReservation.reservationId}
                size={200}
                level="H"
              />
            </div>
            <div>
              <Text strong>Reservation ID: </Text>
              <Text>{createdReservation.reservationId}</Text>
            </div>
            <div>
              <Text strong>Slot: </Text>
              <Text>{createdReservation.slotLocation}</Text>
            </div>
            <Text type="secondary">
              Show this QR code to the parking attendant when you arrive.
            </Text>
          </Space>
        )}
      </Modal>
    </div>
  );
};

export default BookParking;
