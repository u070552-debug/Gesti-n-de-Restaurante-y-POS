/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Product {
  id: string;
  name: string;
  price: number;
  category: 'Comidas' | 'Bebidas' | 'Postres' | 'Entradas';
  description: string;
  ingredients: Array<{
    inventoryItemId: string;
    quantityRequired: number; // Quantity of inventory item used per product unit
  }>;
}

export interface InventoryItem {
  id: string;
  name: string;
  qty: number;       // Current stock levels
  minQty: number;    // Threshold for low-stock warning
  unit: string;      // e.g. "kg", "g", "pz", "L"
  category: 'Carnes' | 'Verduras' | 'Lácteos' | 'Abarrotes' | 'Bebidas';
  costPrice: number; // Cost of purchase
}

export interface Staff {
  id: string;
  name: string;
  role: 'chef' | 'mesero' | 'cajero' | 'admin';
  active: boolean;   // On duty / working now
  phone: string;
  email: string;
  password?: string; // Access password/PIN set by administrator
  schedule: {
    days: string;    // e.g. "Lun - Vie"
    hours: string;   // e.g. "08:00 - 16:00"
  };
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  email: string;
  points: number;     // Loyalty system
  visits: number;
  totalSpent: number;
}

export interface Table {
  id: string;
  number: number;
  capacity: number;
  status: 'free' | 'occupied' | 'serving' | 'billing';
  currentOrderId?: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  notes?: string;
  status: 'pending' | 'cooking' | 'cooked' | 'served';
}

export interface Order {
  id: string;
  tableId: string | 'para_llevar'; // Specific table or Takeout
  tableNumber?: number;
  clientName?: string;
  clientId?: string;
  items: OrderItem[];
  status: 'pending' | 'cooking' | 'served' | 'billing' | 'completed' | 'canceled';
  waiterId?: string;
  waiterName?: string;
  chefId?: string;
  chefName?: string;
  total: number;
  date: string; // ISO DateTime string
  paymentMethod?: 'efectivo' | 'tarjeta' | 'transferencia';
  discount?: number; // percentage or direct amount
}

export interface Sale {
  id: string;
  orderId: string;
  clientName: string;
  total: number;
  date: string;
  waiterName: string;
  paymentMethod: 'efectivo' | 'tarjeta' | 'transferencia';
  itemsCount: number;
  profit: number; // Calculated total revenue minus ingredient cost
}

export interface ShiftSchedule {
  id: string;
  staffId: string;
  staffName: string;
  staffRole: string;
  dayOfWeek: string; // "Lunes", "Martes", etc.
  startTime: string; // "08:00"
  endTime: string;   // "16:00"
}
