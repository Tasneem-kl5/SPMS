import React, { useState } from 'react';
import {
  Card,
  Tabs,
  Table,
  Button,
  Space,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  Switch,
  Typography,
  Tag,
  message,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EnvironmentOutlined,
} from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '@/api/admin.api';
import { parkingSlotApi } from '@/api/parkingSlot.api';
import { ParkingSlotStatus, ParkingSlotType } from '@/types/common.types';
import { formatDateTime, getSlotTypeName, getStatusText } from '@/utils/formatters';
import LoadingSpinner from '@/components/Common/LoadingSpinner';
import EmptyState from '@/components/Common/EmptyState';

const { Title, Text } = Typography;
const { TabPane } = Tabs;

const ParkingLots: React.FC = () => {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('lots');
  const [lotModalVisible, setLotModalVisible] = useState(false);
  const [slotModalVisible, setSlotModalVisible] = useState(false);
  const [editingLot, setEditingLot] = useState<any>(null);
  const [editingSlot, setEditingSlot] = useState<any>(null);
  const [lotForm] = Form.useForm();
  const [slotForm] = Form.useForm();

  // Fetch parking lots
  const { data: lots, isLoading: lotsLoading } = useQuery({
    queryKey: ['parking-lots'],
    queryFn: adminApi.getAllParkingLots,
  });

  // Fetch parking slots
  const { data: slots, isLoading: slotsLoading } = useQuery({
    queryKey: ['parking-slots'],
    queryFn: () => parkingSlotApi.getAllSlots(),
  });

  // Create parking lot mutation
  const createLotMutation = useMutation({
    mutationFn: adminApi.createParkingLot,
    onSuccess: () => {
      message.success('Parking lot created successfully');
      setLotModalVisible(false);
      lotForm.resetFields();
      queryClient.invalidateQueries({ queryKey: ['parking-lots'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.message || 'Failed to create parking lot');
    },
  });

  // Update parking lot mutation
  const updateLotMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) =>
      adminApi.updateParkingLot(id, data),
    onSuccess: () => {
      message.success('Parking lot updated successfully');
      setLotModalVisible(false);
      setEditingLot(null);
      lotForm.resetFields();
      queryClient.invalidateQueries({ queryKey: ['parking-lots'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.message || 'Failed to update parking lot');
    },
  });

  // Create parking slot mutation
  const createSlotMutation = useMutation({
    mutationFn: parkingSlotApi.addSlot,
    onSuccess: () => {
      message.success('Parking slot created successfully');
      setSlotModalVisible(false);
      slotForm.resetFields();
      queryClient.invalidateQueries({ queryKey: ['parking-slots'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.message || 'Failed to create parking slot');
    },
  });

  // Update parking slot mutation
  const updateSlotMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) =>
      parkingSlotApi.updateSlot(id, data),
    onSuccess: () => {
      message.success('Parking slot updated successfully');
      setSlotModalVisible(false);
      setEditingSlot(null);
      slotForm.resetFields();
      queryClient.invalidateQueries({ queryKey: ['parking-slots'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.message || 'Failed to update parking slot');
    },
  });

  // Delete parking slot mutation
  const deleteSlotMutation = useMutation({
    mutationFn: parkingSlotApi.deleteSlot,
    onSuccess: () => {
      message.success('Parking slot deleted successfully');
      queryClient.invalidateQueries({ queryKey: ['parking-slots'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.message || 'Failed to delete parking slot');
    },
  });

  const handleCreateLot = () => {
    lotForm.validateFields().then((values) => {
      if (editingLot) {
        updateLotMutation.mutate({ id: editingLot.id, data: values });
      } else {
        createLotMutation.mutate(values);
      }
    });
  };

  const handleEditLot = (lot: any) => {
    setEditingLot(lot);
    lotForm.setFieldsValue(lot);
    setLotModalVisible(true);
  };

  const handleCreateSlot = () => {
    slotForm.validateFields().then((values) => {
      if (editingSlot) {
        updateSlotMutation.mutate({ id: editingSlot.id, data: values });
      } else {
        createSlotMutation.mutate(values);
      }
    });
  };

  const handleEditSlot = (slot: any) => {
    setEditingSlot(slot);
    slotForm.setFieldsValue(slot);
    setSlotModalVisible(true);
  };

  const handleDeleteSlot = (slotId: number) => {
    Modal.confirm({
      title: 'Delete Parking Slot',
      content: 'Are you sure you want to delete this parking slot?',
      okText: 'Delete',
      okType: 'danger',
      onOk: () => deleteSlotMutation.mutate(slotId),
    });
  };

  const lotColumns = [
    {
      title: 'Lot ID',
      dataIndex: 'lotId',
      key: 'lotId',
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Location',
      dataIndex: 'location',
      key: 'location',
    },
    {
      title: 'Total Slots',
      dataIndex: 'totalSlots',
      key: 'totalSlots',
    },
    {
      title: 'Available',
      dataIndex: 'availableSlots',
      key: 'availableSlots',
      render: (value: number) => <Tag color="green">{value}</Tag>,
    },
    {
      title: 'Occupied',
      dataIndex: 'occupiedSlots',
      key: 'occupiedSlots',
      render: (value: number) => <Tag color="orange">{value}</Tag>,
    },
    {
      title: 'Status',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (isActive: boolean) =>
        isActive ? (
          <Tag color="success">Active</Tag>
        ) : (
          <Tag color="error">Inactive</Tag>
        ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: any) => (
        <Space>
          <Button
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEditLot(record)}
          >
            Edit
          </Button>
        </Space>
      ),
    },
  ];

  const slotColumns = [
    {
      title: 'Slot ID',
      dataIndex: 'slotId',
      key: 'slotId',
    },
    {
      title: 'Parking Lot',
      dataIndex: 'parkingLotName',
      key: 'parkingLotName',
    },
    {
      title: 'Location',
      dataIndex: 'location',
      key: 'location',
    },
    {
      title: 'Floor',
      dataIndex: 'floor',
      key: 'floor',
    },
    {
      title: 'Section',
      dataIndex: 'section',
      key: 'section',
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      render: (type: ParkingSlotType) => {
        const colors = {
          [ParkingSlotType.Standard]: 'blue',
          [ParkingSlotType.Handicap]: 'purple',
          [ParkingSlotType.EVCharging]: 'green',
        };
        return <Tag color={colors[type]}>{getSlotTypeName(type)}</Tag>;
      },
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: ParkingSlotStatus) => {
        const colors = {
          [ParkingSlotStatus.Available]: 'success',
          [ParkingSlotStatus.Occupied]: 'warning',
          [ParkingSlotStatus.Reserved]: 'processing',
          [ParkingSlotStatus.Maintenance]: 'error',
        };
        return <Tag color={colors[status]}>{getStatusText(status, 'slot')}</Tag>;
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: any) => (
        <Space>
          <Button
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEditSlot(record)}
          >
            Edit
          </Button>
          <Button
            size="small"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDeleteSlot(record.id)}
          >
            Delete
          </Button>
        </Space>
      ),
    },
  ];

  if (lotsLoading || slotsLoading) return <LoadingSpinner />;

  return (
    <div>
      <Title level={2}>Parking Management</Title>

      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        tabBarExtraContent={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              if (activeTab === 'lots') {
                setEditingLot(null);
                lotForm.resetFields();
                setLotModalVisible(true);
              } else {
                setEditingSlot(null);
                slotForm.resetFields();
                setSlotModalVisible(true);
              }
            }}
          >
            {activeTab === 'lots' ? 'Add Parking Lot' : 'Add Parking Slot'}
          </Button>
        }
      >
        <TabPane tab="Parking Lots" key="lots">
          <Card>
            {lots && lots.length > 0 ? (
              <Table
                dataSource={lots}
                columns={lotColumns}
                rowKey="id"
                pagination={{ pageSize: 10 }}
              />
            ) : (
              <EmptyState
                message="No Parking Lots"
                description="No parking lots have been created yet"
                actionButton={{
                  text: 'Add Parking Lot',
                  onClick: () => {
                    setEditingLot(null);
                    lotForm.resetFields();
                    setLotModalVisible(true);
                  },
                }}
              />
            )}
          </Card>
        </TabPane>

        <TabPane tab="Parking Slots" key="slots">
          <Card>
            {slots && slots.length > 0 ? (
              <Table
                dataSource={slots}
                columns={slotColumns}
                rowKey="id"
                pagination={{ pageSize: 10 }}
              />
            ) : (
              <EmptyState
                message="No Parking Slots"
                description="No parking slots have been created yet"
                actionButton={{
                  text: 'Add Parking Slot',
                  onClick: () => {
                    setEditingSlot(null);
                    slotForm.resetFields();
                    setSlotModalVisible(true);
                  },
                }}
              />
            )}
          </Card>
        </TabPane>
      </Tabs>

      {/* Parking Lot Modal */}
      <Modal
        title={editingLot ? 'Edit Parking Lot' : 'Create Parking Lot'}
        open={lotModalVisible}
        onOk={handleCreateLot}
        onCancel={() => {
          setLotModalVisible(false);
          setEditingLot(null);
          lotForm.resetFields();
        }}
        confirmLoading={createLotMutation.isPending || updateLotMutation.isPending}
        width={600}
      >
        <Form form={lotForm} layout="vertical">
          <Form.Item
            name="lotId"
            label="Lot ID"
            rules={[{ required: true, message: 'Please enter lot ID' }]}
          >
            <Input placeholder="LOT001" disabled={!!editingLot} />
          </Form.Item>

          <Form.Item
            name="name"
            label="Name"
            rules={[{ required: true, message: 'Please enter lot name' }]}
          >
            <Input placeholder="Main Campus Parking" />
          </Form.Item>

          <Form.Item
            name="location"
            label="Location"
            rules={[{ required: true, message: 'Please enter location' }]}
          >
            <Input placeholder="Building A, Floor 1" />
          </Form.Item>

          <Form.Item
            name="latitude"
            label="Latitude"
            rules={[{ required: true, message: 'Please enter latitude' }]}
          >
            <InputNumber placeholder="31.9539" style={{ width: '100%' }} step={0.0001} />
          </Form.Item>

          <Form.Item
            name="longitude"
            label="Longitude"
            rules={[{ required: true, message: 'Please enter longitude' }]}
          >
            <InputNumber placeholder="35.9106" style={{ width: '100%' }} step={0.0001} />
          </Form.Item>

          <Form.Item name="description" label="Description">
            <Input.TextArea rows={3} placeholder="Description of parking lot" />
          </Form.Item>

          {editingLot && (
            <Form.Item name="isActive" label="Active" valuePropName="checked">
              <Switch />
            </Form.Item>
          )}
        </Form>
      </Modal>

      {/* Parking Slot Modal */}
      <Modal
        title={editingSlot ? 'Edit Parking Slot' : 'Create Parking Slot'}
        open={slotModalVisible}
        onOk={handleCreateSlot}
        onCancel={() => {
          setSlotModalVisible(false);
          setEditingSlot(null);
          slotForm.resetFields();
        }}
        confirmLoading={createSlotMutation.isPending || updateSlotMutation.isPending}
        width={600}
      >
        <Form form={slotForm} layout="vertical">
          <Form.Item
            name="slotId"
            label="Slot ID"
            rules={[{ required: true, message: 'Please enter slot ID' }]}
          >
            <Input placeholder="A-101" disabled={!!editingSlot} />
          </Form.Item>

          <Form.Item
            name="parkingLotId"
            label="Parking Lot"
            rules={[{ required: true, message: 'Please select parking lot' }]}
          >
            <Select placeholder="Select parking lot" disabled={!!editingSlot}>
              {lots?.map((lot: any) => (
                <Select.Option key={lot.id} value={lot.id}>
                  {lot.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="location"
            label="Location"
            rules={[{ required: true, message: 'Please enter location' }]}
          >
            <Input placeholder="Building A, Floor 1, Section A" />
          </Form.Item>

          <Form.Item name="floor" label="Floor">
            <Input placeholder="Ground Floor" />
          </Form.Item>

          <Form.Item name="section" label="Section">
            <Input placeholder="Section A" />
          </Form.Item>

          <Form.Item
            name="type"
            label="Type"
            rules={[{ required: true, message: 'Please select type' }]}
          >
            <Select placeholder="Select slot type" disabled={!!editingSlot}>
              <Select.Option value={ParkingSlotType.Standard}>Standard</Select.Option>
              <Select.Option value={ParkingSlotType.Handicap}>Handicap</Select.Option>
              <Select.Option value={ParkingSlotType.EVCharging}>EV Charging</Select.Option>
            </Select>
          </Form.Item>

          {editingSlot && (
            <Form.Item name="status" label="Status">
              <Select placeholder="Select status">
                <Select.Option value={ParkingSlotStatus.Available}>Available</Select.Option>
                <Select.Option value={ParkingSlotStatus.Occupied}>Occupied</Select.Option>
                <Select.Option value={ParkingSlotStatus.Reserved}>Reserved</Select.Option>
                <Select.Option value={ParkingSlotStatus.Maintenance}>
                  Maintenance
                </Select.Option>
              </Select>
            </Form.Item>
          )}

          {editingSlot && (
            <Form.Item name="isActive" label="Active" valuePropName="checked">
              <Switch />
            </Form.Item>
          )}
        </Form>
      </Modal>
    </div>
  );
};

export default ParkingLots;
