
import React from 'react';

export type BoostType = 'Follower' | 'Like' | 'View' | 'Save' | 'Share';
export type OrderStatus = 'pending' | 'processing' | 'completed' | 'cancelled';
export type TopUpStatus = 'pending' | 'confirmed' | 'cancelled';

export interface User {
  phoneNumber: string;
  isAdmin: boolean;
  coins: number;
  referralCode: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  timestamp: number;
  isRead: boolean;
}

export interface TopUpRequest {
  id: string;
  userPhone: string;
  amount: number;
  screenshot: string; // base64
  status: TopUpStatus;
  timestamp: number;
}

export interface ServiceInfo {
  type: BoostType;
  pricePerUnit: number; // Price in Coins for 1 unit
  isActive: boolean;
}

export interface BoostOption {
  type: BoostType;
  label: string;
  icon: React.ReactNode;
  color: string;
  description: string;
}

export interface BoostOrder {
  id: string;
  userPhone: string;
  type: BoostType;
  url: string;
  amount: number;
  totalPrice: number;
  status: OrderStatus;
  timestamp: number;
}

export interface ViralTip {
  title: string;
  content: string;
  category: string;
}
