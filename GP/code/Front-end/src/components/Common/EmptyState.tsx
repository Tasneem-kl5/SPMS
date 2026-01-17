import React from 'react';
import { Empty, Button } from 'antd';

interface EmptyStateProps {
  message?: string;
  description?: string;
  actionButton?: {
    text: string;
    onClick: () => void;
  };
}

const EmptyState: React.FC<EmptyStateProps> = ({
  message = 'No Data',
  description = 'No data available at the moment',
  actionButton,
}) => {
  return (
    <Empty
      description={
        <div>
          <div style={{ fontSize: 16, fontWeight: 500, marginBottom: 8 }}>
            {message}
          </div>
          <div style={{ color: '#8c8c8c' }}>{description}</div>
        </div>
      }
    >
      {actionButton && (
        <Button type="primary" onClick={actionButton.onClick}>
          {actionButton.text}
        </Button>
      )}
    </Empty>
  );
};

export default EmptyState;

