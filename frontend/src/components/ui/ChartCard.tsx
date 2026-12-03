import React from 'react';
import { DashboardCard } from './DashboardCard';

interface ChartCardProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export const ChartCard: React.FC<ChartCardProps> = ({
  title,
  subtitle,
  action,
  children,
  className = '',
}) => {
  return (
    <DashboardCard title={title} subtitle={subtitle} action={action} className={className}>
      {children}
    </DashboardCard>
  );
};
