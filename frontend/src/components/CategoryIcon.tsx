import React from 'react';
import {
  Utensils,
  ShoppingCart,
  Car,
  ShoppingBag,
  Film,
  Zap,
  Home,
  Tv,
  HeartPulse,
  GraduationCap,
  Wallet,
  Briefcase,
  CircleEllipsis,
  Tag,
  Plane,
  Coffee,
  Smartphone,
  Gift,
  Music,
  Shield,
  LucideIcon,
} from 'lucide-react';

const ICON_MAP: Record<string, LucideIcon> = {
  Utensils,
  ShoppingCart,
  Car,
  ShoppingBag,
  Film,
  Zap,
  Home,
  Tv,
  HeartPulse,
  GraduationCap,
  Wallet,
  Briefcase,
  CircleEllipsis,
  Tag,
  Tags: Tag,
  Plane,
  Coffee,
  Smartphone,
  Gift,
  Music,
  Shield,
};

export const CATEGORY_ICON_OPTIONS = [
  { name: 'Utensils', label: 'Dining' },
  { name: 'ShoppingCart', label: 'Groceries' },
  { name: 'Car', label: 'Transit' },
  { name: 'ShoppingBag', label: 'Shopping' },
  { name: 'Film', label: 'Media' },
  { name: 'Zap', label: 'Utilities' },
  { name: 'Home', label: 'Housing' },
  { name: 'Tv', label: 'Streaming' },
  { name: 'HeartPulse', label: 'Health' },
  { name: 'GraduationCap', label: 'Education' },
  { name: 'Wallet', label: 'Income' },
  { name: 'Briefcase', label: 'Work' },
  { name: 'Plane', label: 'Travel' },
  { name: 'Coffee', label: 'Coffee' },
  { name: 'Smartphone', label: 'Tech' },
  { name: 'Gift', label: 'Gifts' },
  { name: 'Music', label: 'Music' },
  { name: 'Shield', label: 'Insurance' },
  { name: 'Tag', label: 'General' },
];

interface CategoryIconProps {
  icon?: string;
  className?: string;
}

export const CategoryIcon: React.FC<CategoryIconProps> = ({ icon = 'Tag', className = 'w-4 h-4' }) => {
  const IconComponent = ICON_MAP[icon] || Tag;
  return <IconComponent className={className} />;
};
