/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Product, InventoryItem, Staff, Client, Table, Order, Sale, ShiftSchedule } from './types';

export const INITIAL_INVENTORY: InventoryItem[] = [
  { id: 'inv-1', name: 'Premium Ribeye', qty: 24.5, minQty: 5.0, unit: 'kg', category: 'Carnes', costPrice: 180 },
  { id: 'inv-2', name: 'Pechuga de Pollo', qty: 30.0, minQty: 8.0, unit: 'kg', category: 'Carnes', costPrice: 75 },
  { id: 'inv-3', name: 'Jitomate Saladet', qty: 15.0, minQty: 6.0, unit: 'kg', category: 'Verduras', costPrice: 22 },
  { id: 'inv-4', name: 'Lechuga Orejona', qty: 12, minQty: 4, unit: 'pz', category: 'Verduras', costPrice: 15 },
  { id: 'inv-5', name: 'Queso Manchego', qty: 8.2, minQty: 3.0, unit: 'kg', category: 'Lácteos', costPrice: 110 },
  { id: 'inv-6', name: 'Tortillas de Maíz', qty: 18.0, minQty: 5.0, unit: 'kg', category: 'Abarrotes', costPrice: 18 },
  { id: 'inv-7', name: 'Pan para Hamburguesa', qty: 35, minQty: 10, unit: 'pz', category: 'Abarrotes', costPrice: 8 },
  { id: 'inv-8', name: 'Café de Especialidad', qty: 5.8, minQty: 2.0, unit: 'kg', category: 'Abarrotes', costPrice: 240 },
  { id: 'inv-9', name: 'Lata de Coca-Cola', qty: 96, minQty: 24, unit: 'pz', category: 'Bebidas', costPrice: 12 },
  { id: 'inv-10', name: 'Agua Mineral 355ml', qty: 48, minQty: 15, unit: 'pz', category: 'Bebidas', costPrice: 10 },
  { id: 'inv-11', name: 'Filete de Salmón', qty: 3.2, minQty: 4.0, unit: 'kg', category: 'Carnes', costPrice: 210 }, // Low stock!
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'Ribeye Prime con Papas',
    price: 360,
    category: 'Comidas',
    description: 'Corte Ribeye parrillero (300g) acompañado de papas rústicas sazonadas y ensalada de la casa.',
    ingredients: [
      { inventoryItemId: 'inv-1', quantityRequired: 0.35 },
      { inventoryItemId: 'inv-3', quantityRequired: 0.1 },
      { inventoryItemId: 'inv-4', quantityRequired: 0.1 }
    ]
  },
  {
    id: 'prod-2',
    name: 'Hamburguesa Sabor Artesanal',
    price: 185,
    category: 'Comidas',
    description: 'Carne de res seleccionada, pan brioche artesanal, queso manchego fundido, lechuga, jitomate y aderezo especial.',
    ingredients: [
      { inventoryItemId: 'inv-7', quantityRequired: 1 },
      { inventoryItemId: 'inv-5', quantityRequired: 0.08 },
      { inventoryItemId: 'inv-4', quantityRequired: 0.1 },
      { inventoryItemId: 'inv-3', quantityRequired: 0.05 }
    ]
  },
  {
    id: 'prod-3',
    name: 'Tacos de Pollo Grill (3 pzs)',
    price: 135,
    category: 'Comidas',
    description: 'Tortillas de maíz con pechuga de pollo asada al carbón, cebolla asada, cilantro y salsa picante aparte.',
    ingredients: [
      { inventoryItemId: 'inv-6', quantityRequired: 0.12 },
      { inventoryItemId: 'inv-2', quantityRequired: 0.2 }
    ]
  },
  {
    id: 'prod-4',
    name: 'Salmón Glaseado al Limón',
    price: 295,
    category: 'Comidas',
    description: 'Filete de salmón de la casa bañado en cítricos, acompañado de verduras al vapor.',
    ingredients: [
      { inventoryItemId: 'inv-11', quantityRequired: 0.25 },
      { inventoryItemId: 'inv-3', quantityRequired: 0.15 }
    ]
  },
  {
    id: 'prod-5',
    name: 'Nachos Especiales con Queso de la Casa',
    price: 115,
    category: 'Entradas',
    description: 'Totopos crujientes de la casa bañados en queso manchego fundido de alta calidad y chiles en escabeche.',
    ingredients: [
      { inventoryItemId: 'inv-6', quantityRequired: 0.15 },
      { inventoryItemId: 'inv-5', quantityRequired: 0.12 }
    ]
  },
  {
    id: 'prod-6',
    name: 'Refresco Cola Lata',
    price: 45,
    category: 'Bebidas',
    description: 'Servido con hielo y rodaja de limón real de 355ml.',
    ingredients: [
      { inventoryItemId: 'inv-9', quantityRequired: 1 }
    ]
  },
  {
    id: 'prod-7',
    name: 'Agua Mineral Clásica',
    price: 40,
    category: 'Bebidas',
    description: 'Agua mineral de manantial fresca con un toque cítrico de limón.',
    ingredients: [
      { inventoryItemId: 'inv-10', quantityRequired: 1 }
    ]
  },
  {
    id: 'prod-8',
    name: 'Café Capuchino Italiano',
    price: 65,
    category: 'Bebidas',
    description: 'Espresso doble con leche espumosa sedosa y canela espolvoreada encima.',
    ingredients: [
      { inventoryItemId: 'inv-8', quantityRequired: 0.02 }
    ]
  },
  {
    id: 'prod-9',
    name: 'Flan Cremoso Napoleón',
    price: 75,
    category: 'Postres',
    description: 'Flan de vainilla casero con caramelo artesanal líquido y nuez de la india.',
    ingredients: []
  },
  {
    id: 'prod-10',
    name: 'Pastel de Chocolate Profundo',
    price: 90,
    category: 'Postres',
    description: 'Delicioso pastel húmedo de chocolate oscuro, relleno de ganache de cacao al 70%.',
    ingredients: []
  }
];

export const INITIAL_TABLES: Table[] = [
  { id: 'tb-1', number: 1, capacity: 2, status: 'free' },
  { id: 'tb-2', number: 2, capacity: 4, status: 'occupied', currentOrderId: 'ord-active-1' },
  { id: 'tb-3', number: 3, capacity: 4, status: 'free' },
  { id: 'tb-4', number: 4, capacity: 2, status: 'serving', currentOrderId: 'ord-active-2' },
  { id: 'tb-5', number: 5, capacity: 6, status: 'free' },
  { id: 'tb-6', number: 6, capacity: 8, status: 'free' },
  { id: 'tb-7', number: 7, capacity: 4, status: 'free' },
  { id: 'tb-8', number: 8, capacity: 2, status: 'billing', currentOrderId: 'ord-active-3' }
];

export const INITIAL_STAFF: Staff[] = [
  {
    id: 'st-1',
    name: 'Carlos Ortiz',
    role: 'chef',
    active: true,
    phone: '555-123-4567',
    email: 'carlos.ortiz@saborpos.com',
    password: 'carlos',
    schedule: { days: 'Lun, Mar, Mié, Jue, Vie', hours: '08:00 - 16:30' }
  },
  {
    id: 'st-2',
    name: 'Chef Carmen Vega',
    role: 'chef',
    active: true,
    phone: '555-234-5678',
    email: 'carmen.v@saborpos.com',
    password: 'carmen',
    schedule: { days: 'Mié, Jue, Vie, Sáb, Dom', hours: '15:30 - 23:30' }
  },
  {
    id: 'st-3',
    name: 'Diego Sosa',
    role: 'mesero',
    active: true,
    phone: '555-345-6789',
    email: 'diego.s@saborpos.com',
    password: 'diego',
    schedule: { days: 'Lun, Mar, Jue, Sáb, Dom', hours: '12:00 - 20:00' }
  },
  {
    id: 'st-4',
    name: 'Andrea Ruiz',
    role: 'mesero',
    active: true,
    phone: '555-456-7890',
    email: 'andrea.r@saborpos.com',
    password: 'andrea',
    schedule: { days: 'Mié, Jue, Vie, Sáb, Dom', hours: '14:00 - 22:00' }
  },
  {
    id: 'st-5',
    name: 'Mario López',
    role: 'cajero',
    active: true,
    phone: '555-567-8901',
    email: 'mario.l@saborpos.com',
    password: 'mario',
    schedule: { days: 'Lun, Mar, Mié, Jue, Vie', hours: '09:00 - 18:00' }
  },
  {
    id: 'st-6',
    name: 'Laura Peña (Coordinadora)',
    role: 'admin',
    active: true,
    phone: '555-678-9012',
    email: 'laura.p@saborpos.com',
    password: 'laura',
    schedule: { days: 'Lun, Mar, Mié, Jue, Vie, Sáb', hours: '09:00 - 17:00' }
  }
];

export const INITIAL_CLIENTS: Client[] = [
  { id: 'cl-1', name: 'Alejandro Gómez', phone: '555-987-6543', email: 'alejandro.g@gmail.com', points: 145, visits: 12, totalSpent: 4380 },
  { id: 'cl-2', name: 'Beatriz Mendoza', phone: '555-876-5432', email: 'b.mendoza@gmail.com', points: 65, visits: 5, totalSpent: 1950 },
  { id: 'cl-3', name: 'Héctor Flores', phone: '555-765-4321', email: 'hector.f@outlook.com', points: 220, visits: 18, totalSpent: 6920 },
  { id: 'cl-4', name: 'Clara Benítez', phone: '555-654-3210', email: 'clara.b@yahoo.com', points: 30, visits: 2, totalSpent: 450 },
  { id: 'cl-5', name: 'Gustavo Adolfo', phone: '555-543-2109', email: 'gustavo.adolfo@gmail.com', points: 95, visits: 8, totalSpent: 2840 }
];

export const INITIAL_SHIFTS: ShiftSchedule[] = [
  { id: 'sh-1', staffId: 'st-1', staffName: 'Carlos Ortiz', staffRole: 'chef', dayOfWeek: 'Lunes', startTime: '08:00', endTime: '16:00' },
  { id: 'sh-2', staffId: 'st-1', staffName: 'Carlos Ortiz', staffRole: 'chef', dayOfWeek: 'Martes', startTime: '08:00', endTime: '16:00' },
  { id: 'sh-3', staffId: 'st-3', staffName: 'Diego Sosa', staffRole: 'mesero', dayOfWeek: 'Lunes', startTime: '12:00', endTime: '20:00' },
  { id: 'sh-4', staffId: 'st-3', staffName: 'Diego Sosa', staffRole: 'mesero', dayOfWeek: 'Jueves', startTime: '12:00', endTime: '20:00' },
  { id: 'sh-5', staffId: 'st-2', staffName: 'Carmen Vega', staffRole: 'chef', dayOfWeek: 'Sábado', startTime: '15:30', endTime: '23:30' },
  { id: 'sh-6', staffId: 'st-4', staffName: 'Andrea Ruiz', staffRole: 'mesero', dayOfWeek: 'Sábado', startTime: '14:00', endTime: '22:00' },
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ord-active-1',
    tableId: 'tb-2',
    tableNumber: 2,
    clientName: 'Alejandro Gómez',
    clientId: 'cl-1',
    items: [
      { productId: 'prod-2', name: 'Hamburguesa Sabor Artesanal', price: 185, quantity: 2, notes: 'Sin cebolla una', status: 'cooking' },
      { productId: 'prod-6', name: 'Refresco Cola Lata', price: 45, quantity: 2, status: 'served' }
    ],
    status: 'cooking',
    waiterId: 'st-3',
    waiterName: 'Diego Sosa',
    chefId: 'st-1',
    chefName: 'Carlos Ortiz',
    total: 460,
    date: new Date(Date.now() - 45 * 60000).toISOString() // 45 mins ago
  },
  {
    id: 'ord-active-2',
    tableId: 'tb-4',
    tableNumber: 4,
    clientName: 'Beatriz Mendoza',
    clientId: 'cl-2',
    items: [
      { productId: 'prod-3', name: 'Tacos de Pollo Grill (3 pzs)', price: 135, quantity: 1, notes: 'Salsa roja extra', status: 'served' },
      { productId: 'prod-7', name: 'Agua Mineral Clásica', price: 40, quantity: 1, status: 'served' }
    ],
    status: 'served',
    waiterId: 'st-4',
    waiterName: 'Andrea Ruiz',
    chefId: 'st-2',
    chefName: 'Carmen Vega',
    total: 175,
    date: new Date(Date.now() - 80 * 60000).toISOString() // 80 mins ago
  },
  {
    id: 'ord-active-3',
    tableId: 'tb-8',
    tableNumber: 8,
    clientName: 'Héctor Flores',
    clientId: 'cl-3',
    items: [
      { productId: 'prod-1', name: 'Ribeye Prime con Papas', price: 360, quantity: 1, status: 'served' },
      { productId: 'prod-8', name: 'Café Capuchino Italiano', price: 65, quantity: 1, status: 'served' },
      { productId: 'prod-10', name: 'Pastel de Chocolate Profundo', price: 90, quantity: 1, status: 'served' }
    ],
    status: 'billing',
    waiterId: 'st-3',
    waiterName: 'Diego Sosa',
    chefId: 'st-1',
    chefName: 'Carlos Ortiz',
    total: 515,
    date: new Date(Date.now() - 110 * 60000).toISOString() // 110 mins ago
  }
];

export const INITIAL_SALES: Sale[] = [
  {
    id: 'sale-1',
    orderId: 'ord-past-1',
    clientName: 'Alejandro Gómez',
    total: 545,
    date: new Date(Date.now() - 1 * 24 * 3600000).toISOString().split('T')[0] + 'T14:30:00Z', // Yesterday afternoon
    waiterName: 'Diego Sosa',
    paymentMethod: 'tarjeta',
    itemsCount: 3,
    profit: 310
  },
  {
    id: 'sale-2',
    orderId: 'ord-past-2',
    clientName: 'Beatriz Mendoza',
    total: 220,
    date: new Date(Date.now() - 1 * 24 * 3600000).toISOString().split('T')[0] + 'T15:15:00Z',
    waiterName: 'Andrea Ruiz',
    paymentMethod: 'efectivo',
    itemsCount: 2,
    profit: 130
  },
  {
    id: 'sale-3',
    orderId: 'ord-past-3',
    clientName: 'Público General',
    total: 185,
    date: new Date(Date.now() - 2 * 24 * 3600000).toISOString().split('T')[0] + 'T19:00:00Z', // 2 days ago
    waiterName: 'Diego Sosa',
    paymentMethod: 'efectivo',
    itemsCount: 1,
    profit: 110
  },
  {
    id: 'sale-4',
    orderId: 'ord-past-4',
    clientName: 'Héctor Flores',
    total: 810,
    date: new Date(Date.now() - 2 * 24 * 3600000).toISOString().split('T')[0] + 'T21:10:00Z',
    waiterName: 'Andrea Ruiz',
    paymentMethod: 'tarjeta',
    itemsCount: 4,
    profit: 490
  },
  {
    id: 'sale-5',
    orderId: 'ord-past-5',
    clientName: 'Clara Benítez',
    total: 450,
    date: new Date(Date.now() - 3 * 24 * 3600000).toISOString().split('T')[0] + 'T13:45:00Z', // 3 days ago
    waiterName: 'Diego Sosa',
    paymentMethod: 'transferencia',
    itemsCount: 3,
    profit: 260
  },
  {
    id: 'sale-6',
    orderId: 'ord-past-6',
    clientName: 'Gustavo Adolfo',
    total: 395,
    date: new Date(Date.now() - 3 * 24 * 3600000).toISOString().split('T')[0] + 'T18:20:00Z',
    waiterName: 'Andrea Ruiz',
    paymentMethod: 'tarjeta',
    itemsCount: 3,
    profit: 225
  },
  {
    id: 'sale-7',
    orderId: 'ord-past-7',
    clientName: 'Público General',
    total: 610,
    date: new Date(Date.now() - 4 * 24 * 3600000).toISOString().split('T')[0] + 'T20:50:00Z', // 4 days ago
    waiterName: 'Diego Sosa',
    paymentMethod: 'efectivo',
    itemsCount: 4,
    profit: 340
  },
  {
    id: 'sale-8',
    orderId: 'ord-past-8',
    clientName: 'Alejandro Gómez',
    total: 720,
    date: new Date(Date.now() - 5 * 24 * 3600000).toISOString().split('T')[0] + 'T14:10:00Z', // 5 days ago
    waiterName: 'Andrea Ruiz',
    paymentMethod: 'tarjeta',
    itemsCount: 5,
    profit: 430
  },
  {
    id: 'sale-9',
    orderId: 'ord-past-9',
    clientName: 'Beatriz Mendoza',
    total: 310,
    date: new Date(Date.now() - 6 * 24 * 3600000).toISOString().split('T')[0] + 'T16:40:00Z', // 6 days ago
    waiterName: 'Diego Sosa',
    paymentMethod: 'efectivo',
    itemsCount: 2,
    profit: 170
  },
  {
    id: 'sale-10',
    orderId: 'ord-past-10',
    clientName: 'Héctor Flores',
    total: 950,
    date: new Date(Date.now() - 7 * 24 * 3600000).toISOString().split('T')[0] + 'T21:30:00Z', // 7 days ago
    waiterName: 'Andrea Ruiz',
    paymentMethod: 'tarjeta',
    itemsCount: 6,
    profit: 580
  }
];
