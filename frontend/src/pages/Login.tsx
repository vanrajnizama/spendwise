import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AuthLayout } from '../components/auth/AuthLayout';
import { LoginForm } from '../components/auth/LoginForm';
import { AuthIllustration } from '../components/auth/AuthIllustration';

export const LoginPage: React.FC = () => {
  const { user, loading } = useAuth();

  if (!loading && user) {
    return <Navigate to="/" replace />;
  }

  return (
    <AuthLayout illustration={<AuthIllustration />}>
      <LoginForm />
    </AuthLayout>
  );
};

export const Login = LoginPage;
export default LoginPage;
