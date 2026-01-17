import React from 'react';
import { Tag } from 'antd';
import { getStatusColor, getStatusText } from '@/utils/formatters';

interface StatusBadgeProps {
  status: number;
  type: 'reservation' | 'penalty' | 'slot';
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, type }) => {
  const text = getStatusText(status, type);
  const color = getStatusColor(text);

  return <Tag color={color}>{text}</Tag>;
};

export default StatusBadge;

