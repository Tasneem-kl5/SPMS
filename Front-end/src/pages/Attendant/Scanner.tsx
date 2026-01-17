import React, { useState } from 'react';
import {
  Card,
  Button,
  Input,
  Space,
  Typography,
  Radio,
  Alert,
  Modal,
  Tag,
  Divider,
} from 'antd';
import {
  QrcodeOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ScanOutlined,
} from '@ant-design/icons';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { verificationApi } from '@/api/verification.api';
import { message } from 'antd';

const { Title, Text } = Typography;

type ScanMethod = 'QR' | 'ID' | 'Manual';

const Scanner: React.FC = () => {
  const queryClient = useQueryClient();
  const [scanMethod, setScanMethod] = useState<ScanMethod>('QR');
  const [inputValue, setInputValue] = useState('');
  const [resultModalVisible, setResultModalVisible] = useState(false);
  const [verificationResult, setVerificationResult] = useState<any>(null);

  // Scan mutation
  const scanMutation = useMutation({
    mutationFn: verificationApi.scanReservation,
    onSuccess: (data) => {
      setVerificationResult(data);
      setResultModalVisible(true);
      setInputValue('');
      queryClient.invalidateQueries({ queryKey: ['today-report'] });
      queryClient.invalidateQueries({ queryKey: ['verification-history'] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.message || 'Verification failed');
    },
  });

  const handleScan = () => {
    if (!inputValue.trim()) {
      message.warning('Please enter a code');
      return;
    }

    scanMutation.mutate({
      code: inputValue.trim(),
      method: scanMethod,
    });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleScan();
    }
  };

  const getMethodLabel = () => {
    switch (scanMethod) {
      case 'QR':
        return 'Scan or Enter QR Code';
      case 'ID':
        return 'Enter Reservation ID';
      case 'Manual':
        return 'Enter Student ID';
      default:
        return 'Enter Code';
    }
  };

  const getPlaceholder = () => {
    switch (scanMethod) {
      case 'QR':
        return 'Scan QR code or enter code manually';
      case 'ID':
        return 'Enter reservation ID (e.g., RES20240106001)';
      case 'Manual':
        return 'Enter student ID (e.g., 123456)';
      default:
        return 'Enter code';
    }
  };

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <Title level={2}>Parking Verification</Title>

      <Card>
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          {/* Scan Method Selection */}
          <div>
            <Text strong>Select Verification Method:</Text>
            <div style={{ marginTop: 12 }}>
              <Radio.Group
                value={scanMethod}
                onChange={(e) => setScanMethod(e.target.value)}
                buttonStyle="solid"
                size="large"
              >
                <Radio.Button value="QR">
                  <QrcodeOutlined /> QR Code
                </Radio.Button>
                <Radio.Button value="ID">
                  <ScanOutlined /> Reservation ID
                </Radio.Button>
                <Radio.Button value="Manual">
                  Manual Entry
                </Radio.Button>
              </Radio.Group>
            </div>
          </div>

          {/* Instructions */}
          <Alert
            message="How to use"
            description={
              scanMethod === 'QR'
                ? 'Scan the QR code from the student\'s reservation or enter the code manually.'
                : scanMethod === 'ID'
                ? 'Enter the reservation ID shown on the student\'s reservation confirmation.'
                : 'Manually enter the student\'s ID to verify their active reservation.'
            }
            type="info"
            showIcon
          />

          {/* Input Section */}
          <div>
            <Text strong>{getMethodLabel()}:</Text>
            <div style={{ marginTop: 12 }}>
              <Input
                size="large"
                placeholder={getPlaceholder()}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                autoFocus
                prefix={<QrcodeOutlined />}
              />
            </div>
          </div>

          {/* Action Button */}
          <Button
            type="primary"
            size="large"
            block
            icon={<CheckCircleOutlined />}
            onClick={handleScan}
            loading={scanMutation.isPending}
          >
            Verify Parking
          </Button>
        </Space>
      </Card>

      {/* Verification Result Modal */}
      <Modal
        title={
          <Space>
            {verificationResult?.success ? (
              <>
                <CheckCircleOutlined style={{ color: '#52c41a', fontSize: 24 }} />
                <span>{verificationResult?.alreadyVerified ? 'Already Verified' : 'Verification Successful'}</span>
              </>
            ) : (
              <>
                <CloseCircleOutlined style={{ color: '#ff4d4f', fontSize: 24 }} />
                <span>Verification Failed</span>
              </>
            )}
          </Space>
        }
        open={resultModalVisible}
        onCancel={() => setResultModalVisible(false)}
        footer={[
          <Button
            key="close"
            type="primary"
            onClick={() => setResultModalVisible(false)}
          >
            Close
          </Button>,
        ]}
        width={500}
      >
        {verificationResult && (
          <Space direction="vertical" size="middle" style={{ width: '100%' }}>
            {verificationResult.success ? (
              <>
                <div
                  style={{
                    padding: 16,
                    background: verificationResult.alreadyVerified ? '#fffbe6' : '#f6ffed',
                    border: `1px solid ${verificationResult.alreadyVerified ? '#ffe58f' : '#b7eb8f'}`,
                    borderRadius: 4,
                  }}
                >
                  <Text strong style={{ color: verificationResult.alreadyVerified ? '#faad14' : '#52c41a' }}>
                    {verificationResult.alreadyVerified 
                      ? '⚠ This reservation was already verified' 
                      : '✓ Vehicle is authorized to park'}
                  </Text>
                  {verificationResult.alreadyVerified && verificationResult.verifiedAt && (
                    <div style={{ marginTop: 8 }}>
                      <Text type="secondary">
                        Verified at: {new Date(verificationResult.verifiedAt).toLocaleString()}
                      </Text>
                    </div>
                  )}
                </div>

                <Divider />

                {verificationResult.reservation && (
                  <>
                    <div>
                      <Text type="secondary">Student Name</Text>
                      <div>
                        <Text strong style={{ fontSize: 16 }}>
                          {verificationResult.reservation.studentName}
                        </Text>
                      </div>
                    </div>

                    <div>
                      <Text type="secondary">Student ID</Text>
                      <div>
                        <Text strong>{verificationResult.reservation.studentId}</Text>
                      </div>
                    </div>

                    <div>
                      <Text type="secondary">Vehicle Number</Text>
                      <div>
                        <Text strong>{verificationResult.reservation.vehicleNumber}</Text>
                      </div>
                    </div>

                    <div>
                      <Text type="secondary">Assigned Slot</Text>
                      <div>
                        <Tag color="blue" style={{ fontSize: 14 }}>
                          {verificationResult.reservation.slotLocation}
                        </Tag>
                      </div>
                    </div>

                    <div>
                      <Text type="secondary">Reservation Period</Text>
                      <div>
                        <Text>
                          {new Date(verificationResult.reservation.startTime).toLocaleString()} 
                          {' - '}
                          {new Date(verificationResult.reservation.endTime).toLocaleString()}
                        </Text>
                      </div>
                    </div>
                  </>
                )}
              </>
            ) : (
              <>
                <div
                  style={{
                    padding: 16,
                    background: '#fff2e8',
                    border: '1px solid #ffbb96',
                    borderRadius: 4,
                  }}
                >
                  <Text strong style={{ color: '#ff4d4f' }}>
                    ✗ Verification Failed
                  </Text>
                </div>

                <Alert
                  message="Possible reasons:"
                  description={
                    <ul style={{ margin: '8px 0', paddingLeft: 20 }}>
                      <li>Invalid or expired reservation</li>
                      <li>Reservation has been cancelled</li>
                      <li>Incorrect code or ID entered</li>
                      <li>Reservation not yet active</li>
                    </ul>
                  }
                  type="warning"
                  showIcon
                />

                {verificationResult.message && (
                  <div>
                    <Text type="secondary">Error Message:</Text>
                    <div>
                      <Text>{verificationResult.message}</Text>
                    </div>
                  </div>
                )}
              </>
            )}
          </Space>
        )}
      </Modal>
    </div>
  );
};

export default Scanner;
