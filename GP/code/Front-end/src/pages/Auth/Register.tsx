import React, { useState } from 'react';
import { Form, Input, Button, Card, Typography, message, Row, Col } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined, CarOutlined, PhoneOutlined, IdcardOutlined } from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import { authApi } from '@/api/auth.api';
import { ROUTES } from '@/utils/constants';
import { validatePassword, validateStudentId } from '@/utils/validators';

const { Title, Text } = Typography;

interface RegisterFormData {
  email: string;
  password: string;
  confirmPassword: string;
  fullName: string;
  studentId: string;
  vehicleNumber: string;
  vehicleModel?: string;
  vehicleColor?: string;
  phoneNumber?: string;
}

const Register: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const navigate = useNavigate();

  const onFinish = async (values: RegisterFormData) => {
    // Validate password
    const passwordValidation = validatePassword(values.password);
    if (!passwordValidation.valid) {
      message.error(passwordValidation.message);
      return;
    }

    // Validate student ID
    if (!validateStudentId(values.studentId)) {
      message.error('Student ID must be 6 digits');
      return;
    }

    setLoading(true);
    try {
      const response = await authApi.register(values);

      if (response.success) {
        message.success('Registration successful! Please login.');
        navigate(ROUTES.LOGIN);
      } else {
        message.error(response.message || 'Registration failed');
      }
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        padding: '20px',
      }}
    >
      <Card
        style={{
          width: '100%',
          maxWidth: 600,
          boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <Title level={2} style={{ marginBottom: 8 }}>
            Student Registration
          </Title>
          <Text type="secondary">Create your parking account</Text>
        </div>

        <Form
          form={form}
          name="register"
          onFinish={onFinish}
          autoComplete="off"
          layout="vertical"
          requiredMark={false}
          scrollToFirstError
        >
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="fullName"
                label="Full Name"
                rules={[{ required: true, message: 'Please enter your full name' }]}
              >
                <Input prefix={<UserOutlined />} placeholder="John Doe" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="studentId"
                label="Student ID"
                rules={[
                  { required: true, message: 'Please enter your student ID' },
                  { pattern: /^\d{6}$/, message: 'Student ID must be 6 digits' },
                ]}
              >
                <Input prefix={<IdcardOutlined />} placeholder="123456" maxLength={6} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Please enter your email' },
              { type: 'email', message: 'Please enter a valid email' },
            ]}
          >
            <Input prefix={<MailOutlined />} placeholder="student@just.edu.jo" />
          </Form.Item>

          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="password"
                label="Password"
                rules={[
                  { required: true, message: 'Please enter your password' },
                  { min: 8, message: 'Password must be at least 8 characters' },
                ]}
                hasFeedback
              >
                <Input.Password prefix={<LockOutlined />} placeholder="********" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="confirmPassword"
                label="Confirm Password"
                dependencies={['password']}
                hasFeedback
                rules={[
                  { required: true, message: 'Please confirm your password' },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value || getFieldValue('password') === value) {
                        return Promise.resolve();
                      }
                      return Promise.reject(new Error('Passwords do not match'));
                    },
                  }),
                ]}
              >
                <Input.Password prefix={<LockOutlined />} placeholder="********" />
              </Form.Item>
            </Col>
          </Row>

          <Typography.Title level={5} style={{ marginTop: 16, marginBottom: 16 }}>
            Vehicle Information
          </Typography.Title>

          <Form.Item
            name="vehicleNumber"
            label="Vehicle Number"
            rules={[{ required: true, message: 'Please enter your vehicle number' }]}
          >
            <Input prefix={<CarOutlined />} placeholder="JO-12345" />
          </Form.Item>

          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item name="vehicleModel" label="Vehicle Model (Optional)">
                <Input placeholder="Toyota Camry" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item name="vehicleColor" label="Vehicle Color (Optional)">
                <Input placeholder="White" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="phoneNumber" label="Phone Number (Optional)">
            <Input prefix={<PhoneOutlined />} placeholder="0791234567" />
          </Form.Item>

          <Form.Item style={{ marginTop: 24, marginBottom: 0 }}>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              block
              size="large"
            >
              Register
            </Button>
          </Form.Item>
        </Form>

        <div style={{ textAlign: 'center', marginTop: 24 }}>
          <Text type="secondary">
            Already have an account?{' '}
            <Link to={ROUTES.LOGIN} style={{ fontWeight: 500 }}>
              Sign in here
            </Link>
          </Text>
        </div>
      </Card>
    </div>
  );
};

export default Register;
