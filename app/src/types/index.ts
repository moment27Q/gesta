// Tipos para el sistema de gestión de inventario

export interface Category {
  id: string;
  name: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Supplier {
  id: string;
  name: string;
  contact: string;
  email: string;
  phone: string;
  address: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string;
  categoryId: string;
  supplierId: string;
  quantity: number;
  minStock: number;
  maxStock: number;
  unitPrice: number;
  costPrice: number;
  unit: string;
  location: string;
  createdAt: Date;
  updatedAt: Date;
}

export type MovementType = 'IN' | 'OUT';

export interface StockMovement {
  id: string;
  productId: string;
  type: MovementType;
  quantity: number;
  reason: string;
  reference: string;
  notes: string;
  createdAt: Date;
  createdBy: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'master' | 'admin' | 'manager' | 'operator';
  avatar?: string;
}

export type PlanType = 'BASICO' | 'INTERMEDIO' | 'PREMIUM';

export interface AccountPlan {
  email: string;
  userName: string;
  plan: PlanType;
  assignedAt: Date;
  assignedBy: string;
}

export interface AccountSummary {
  email: string;
  name: string;
  role: User['role'];
}

export interface DashboardStats {
  totalProducts: number;
  totalStockValue: number;
  lowStockCount: number;
  todayMovements: number;
  inMovements: number;
  outMovements: number;
}

export interface Alert {
  id: string;
  productId: string;
  productName: string;
  type: 'LOW_STOCK' | 'OVERSTOCK' | 'EXPIRED';
  message: string;
  severity: 'low' | 'medium' | 'high';
  createdAt: Date;
  read: boolean;
}

export interface FilterOptions {
  search?: string;
  categoryId?: string;
  supplierId?: string;
  lowStock?: boolean;
  dateFrom?: Date;
  dateTo?: Date;
}
