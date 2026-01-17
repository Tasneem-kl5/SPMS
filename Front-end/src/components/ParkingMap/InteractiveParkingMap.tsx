import React, { useState, useRef, useEffect } from 'react';
import { Card, Select, Typography, Space, Tag, Tooltip, Button, Spin, Empty } from 'antd';
import { 
  ZoomInOutlined, 
  ZoomOutOutlined, 
  FullscreenOutlined,
  ReloadOutlined,
  CarOutlined,
  ThunderboltOutlined,
  MedicineBoxOutlined
} from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { parkingSlotApi } from '@/api/parkingSlot.api';
import type { ParkingSlotDto, ParkingLot } from '@/types/reservation.types';
import { ParkingSlotType, ParkingSlotStatus } from '@/types/common.types';

const { Text, Title } = Typography;

interface InteractiveParkingMapProps {
  availableSlots?: ParkingSlotDto[];
  selectedSlot: ParkingSlotDto | null;
  onSlotSelect: (slot: ParkingSlotDto) => void;
  startTime?: string;
  endTime?: string;
}

const InteractiveParkingMap: React.FC<InteractiveParkingMapProps> = ({
  availableSlots = [],
  selectedSlot,
  onSlotSelect,
  startTime,
  endTime
}) => {
  const [selectedLotId, setSelectedLotId] = useState<number | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Fetch parking lots
  const { data: parkingLots, isLoading: lotsLoading } = useQuery({
    queryKey: ['parking-lots'],
    queryFn: parkingSlotApi.getParkingLots,
  });

  // Fetch all slots for the selected lot
  const { data: allSlots, isLoading: slotsLoading } = useQuery({
    queryKey: ['parking-slots-lot', selectedLotId],
    queryFn: () => parkingSlotApi.getSlotsByLotId(selectedLotId!),
    enabled: !!selectedLotId,
  });

  // Set first lot as default when lots load
  useEffect(() => {
    if (parkingLots && parkingLots.length > 0 && !selectedLotId) {
      setSelectedLotId(parkingLots[0].id);
    }
  }, [parkingLots, selectedLotId]);

  const selectedLot = parkingLots?.find(lot => lot.id === selectedLotId);

  // Create a set of available slot IDs for quick lookup
  const availableSlotIds = new Set(availableSlots.map(s => s.id));

  // Determine slot status for display
  const getSlotDisplayStatus = (slot: ParkingSlotDto): 'available' | 'occupied' | 'selected' | 'disabled' => {
    if (selectedSlot?.id === slot.id) return 'selected';
    if (availableSlotIds.has(slot.id)) return 'available';
    if (slot.status === ParkingSlotStatus.Maintenance) return 'disabled';
    return 'occupied';
  };

  // Get slot color based on status
  const getSlotColor = (status: 'available' | 'occupied' | 'selected' | 'disabled'): string => {
    switch (status) {
      case 'available': return '#52c41a';
      case 'selected': return '#1890ff';
      case 'occupied': return '#ff4d4f';
      case 'disabled': return '#d9d9d9';
      default: return '#d9d9d9';
    }
  };

  // Get slot type icon
  const getSlotTypeIcon = (type: ParkingSlotType) => {
    switch (type) {
      case ParkingSlotType.EVCharging:
        return <ThunderboltOutlined style={{ fontSize: 12, color: '#faad14' }} />;
      case ParkingSlotType.Handicap:
        return <MedicineBoxOutlined style={{ fontSize: 12, color: '#1890ff' }} />;
      default:
        return null;
    }
  };

  // Handle slot click
  const handleSlotClick = (slot: ParkingSlotDto) => {
    if (availableSlotIds.has(slot.id)) {
      onSlotSelect(slot);
    }
  };

  // Zoom controls
  const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.2, 2));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.2, 0.5));
  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  // Pan handling
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 0) {
      setIsDragging(true);
      setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      setPan({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Wheel zoom
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setZoom(prev => Math.min(Math.max(prev + delta, 0.5), 2));
  };

  if (lotsLoading) {
    return (
      <Card>
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin size="large" />
          <div style={{ marginTop: 16 }}>Loading parking lots...</div>
        </div>
      </Card>
    );
  }

  if (!parkingLots || parkingLots.length === 0) {
    return (
      <Card>
        <Empty description="No parking lots available" />
      </Card>
    );
  }

  return (
    <Card>
      {/* Header with lot selector and controls */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: 16,
        flexWrap: 'wrap',
        gap: 12
      }}>
        <Space>
          <Text strong>Parking Lot:</Text>
          <Select
            value={selectedLotId}
            onChange={setSelectedLotId}
            style={{ width: 250 }}
            options={parkingLots.map(lot => ({
              value: lot.id,
              label: `${lot.name} (${lot.totalSlots} slots)`
            }))}
          />
        </Space>

        <Space>
          <Button icon={<ZoomOutOutlined />} onClick={handleZoomOut} disabled={zoom <= 0.5} />
          <Text>{Math.round(zoom * 100)}%</Text>
          <Button icon={<ZoomInOutlined />} onClick={handleZoomIn} disabled={zoom >= 2} />
          <Button icon={<ReloadOutlined />} onClick={handleResetView}>Reset</Button>
        </Space>
      </div>

      {/* Legend */}
      <div style={{ 
        display: 'flex', 
        gap: 16, 
        marginBottom: 16,
        flexWrap: 'wrap'
      }}>
        <Space>
          <div style={{ 
            width: 20, 
            height: 20, 
            backgroundColor: '#52c41a', 
            borderRadius: 4 
          }} />
          <Text>Available</Text>
        </Space>
        <Space>
          <div style={{ 
            width: 20, 
            height: 20, 
            backgroundColor: '#ff4d4f', 
            borderRadius: 4 
          }} />
          <Text>Occupied</Text>
        </Space>
        <Space>
          <div style={{ 
            width: 20, 
            height: 20, 
            backgroundColor: '#1890ff', 
            borderRadius: 4 
          }} />
          <Text>Selected</Text>
        </Space>
        <Space>
          <div style={{ 
            width: 20, 
            height: 20, 
            backgroundColor: '#d9d9d9', 
            borderRadius: 4 
          }} />
          <Text>Disabled</Text>
        </Space>
        <Space>
          <ThunderboltOutlined style={{ color: '#faad14' }} />
          <Text>EV Charging</Text>
        </Space>
        <Space>
          <MedicineBoxOutlined style={{ color: '#1890ff' }} />
          <Text>Handicap</Text>
        </Space>
      </div>

      {/* SVG Map Container */}
      <div 
        ref={containerRef}
        style={{ 
          width: '100%', 
          height: 450,
          overflow: 'hidden',
          backgroundColor: selectedLot?.mapBackgroundColor || '#f5f5f5',
          borderRadius: 8,
          border: '1px solid #d9d9d9',
          cursor: isDragging ? 'grabbing' : 'grab',
          position: 'relative'
        }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
      >
        {slotsLoading ? (
          <div style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            height: '100%' 
          }}>
            <Spin size="large" />
          </div>
        ) : (
          <svg
            ref={svgRef}
            width={selectedLot?.mapWidth || 800}
            height={selectedLot?.mapHeight || 500}
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: 'center center',
              transition: isDragging ? 'none' : 'transform 0.1s ease-out'
            }}
          >
            {/* Parking lot title */}
            <text
              x={20}
              y={30}
              fontSize={18}
              fontWeight="bold"
              fill="#333"
            >
              {selectedLot?.name}
            </text>

            {/* Driving lanes (decorative) */}
            <rect x={0} y={45} width={selectedLot?.mapWidth || 800} height={8} fill="#999" opacity={0.3} />

            {/* Parking slots */}
            {allSlots?.map((slot) => {
              const displayStatus = getSlotDisplayStatus(slot);
              const isClickable = displayStatus === 'available';
              const slotColor = getSlotColor(displayStatus);

              return (
                <g key={slot.id}>
                  <Tooltip 
                    title={
                      <div>
                        <div><strong>Slot: {slot.slotId}</strong></div>
                        <div>Location: {slot.location}</div>
                        <div>Section: {slot.section}</div>
                        <div>Type: {ParkingSlotType[slot.type]}</div>
                        <div>Status: {displayStatus === 'available' ? 'Available' : displayStatus === 'selected' ? 'Selected' : 'Occupied'}</div>
                        {isClickable && <div style={{ marginTop: 8, color: '#52c41a' }}>Click to select</div>}
                      </div>
                    }
                  >
                    <rect
                      x={slot.mapX}
                      y={slot.mapY}
                      width={slot.mapWidth}
                      height={slot.mapHeight}
                      fill={slotColor}
                      stroke={displayStatus === 'selected' ? '#0050b3' : '#fff'}
                      strokeWidth={displayStatus === 'selected' ? 3 : 1}
                      rx={4}
                      ry={4}
                      style={{
                        cursor: isClickable ? 'pointer' : 'not-allowed',
                        transition: 'all 0.2s ease',
                        opacity: displayStatus === 'disabled' ? 0.5 : 1
                      }}
                      onClick={() => handleSlotClick(slot)}
                      onMouseEnter={(e) => {
                        if (isClickable) {
                          e.currentTarget.style.filter = 'brightness(1.1)';
                          e.currentTarget.style.strokeWidth = '2';
                        }
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.filter = 'none';
                        e.currentTarget.style.strokeWidth = displayStatus === 'selected' ? '3' : '1';
                      }}
                    />
                  </Tooltip>

                  {/* Slot label */}
                  <text
                    x={slot.mapX + slot.mapWidth / 2}
                    y={slot.mapY + slot.mapHeight / 2 + 4}
                    textAnchor="middle"
                    fontSize={10}
                    fill="#fff"
                    fontWeight="bold"
                    pointerEvents="none"
                  >
                    {slot.location}
                  </text>

                  {/* Slot type indicator */}
                  {(slot.type === ParkingSlotType.EVCharging || slot.type === ParkingSlotType.Handicap) && (
                    <foreignObject
                      x={slot.mapX + slot.mapWidth - 16}
                      y={slot.mapY + 2}
                      width={14}
                      height={14}
                      pointerEvents="none"
                    >
                      {getSlotTypeIcon(slot.type)}
                    </foreignObject>
                  )}
                </g>
              );
            })}

            {/* Entrance/Exit markers */}
            <g>
              <rect x={0} y={(selectedLot?.mapHeight || 500) / 2 - 20} width={30} height={40} fill="#1890ff" rx={4} />
              <text 
                x={15} 
                y={(selectedLot?.mapHeight || 500) / 2 + 5} 
                textAnchor="middle" 
                fill="#fff" 
                fontSize={10}
                fontWeight="bold"
              >
                IN
              </text>
            </g>
            <g>
              <rect x={(selectedLot?.mapWidth || 800) - 30} y={(selectedLot?.mapHeight || 500) / 2 - 20} width={30} height={40} fill="#ff4d4f" rx={4} />
              <text 
                x={(selectedLot?.mapWidth || 800) - 15} 
                y={(selectedLot?.mapHeight || 500) / 2 + 5} 
                textAnchor="middle" 
                fill="#fff" 
                fontSize={10}
                fontWeight="bold"
              >
                OUT
              </text>
            </g>
          </svg>
        )}
      </div>

      {/* Selected slot info */}
      {selectedSlot && (
        <div style={{ 
          marginTop: 16, 
          padding: 16, 
          backgroundColor: '#e6f7ff', 
          borderRadius: 8,
          border: '1px solid #91d5ff'
        }}>
          <Space direction="vertical" size="small">
            <Text strong style={{ fontSize: 16 }}>
              <CarOutlined style={{ marginRight: 8 }} />
              Selected Slot: {selectedSlot.slotId}
            </Text>
            <Space split={<span style={{ color: '#d9d9d9' }}>|</span>}>
              <Text>Location: {selectedSlot.location}</Text>
              <Text>Section: {selectedSlot.section}</Text>
              <Text>Floor: {selectedSlot.floor}</Text>
              <Tag color={
                selectedSlot.type === ParkingSlotType.EVCharging ? 'gold' :
                selectedSlot.type === ParkingSlotType.Handicap ? 'blue' : 'default'
              }>
                {ParkingSlotType[selectedSlot.type]}
              </Tag>
            </Space>
          </Space>
        </div>
      )}
    </Card>
  );
};

export default InteractiveParkingMap;

