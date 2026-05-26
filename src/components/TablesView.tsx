/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Users, 
  Plus, 
  Trash2, 
  Clock, 
  CheckCircle, 
  Coffee, 
  UtensilsCrossed, 
  Calculator, 
  User, 
  ChevronRight, 
  MenuSquare,
  Search,
  Check,
  Tag,
  CircleDot,
  Coins,
  CreditCard
} from 'lucide-react';
import { Table, Order, Product, Staff, Client, OrderItem } from '../types';

interface TablesViewProps {
  tables: Table[];
  orders: Order[];
  products: Product[];
  staff: Staff[];
  clients: Client[];
  currentUser?: Staff | null;
  onUpdateTables: (tables: Table[]) => void;
  onUpdateOrders: (orders: Order[]) => void;
  onUpdateClients: (clients: Client[]) => void;
  onAddSale: (sale: any) => void;
  onSubtractInventory: (items: { productId: string; qty: number }[]) => boolean; 
  onShowNotification: (msg: string, type: 'success' | 'warning') => void;
}

export default function TablesView({
  tables,
  orders,
  products,
  staff,
  clients,
  currentUser,
  onUpdateTables,
  onUpdateOrders,
  onUpdateClients,
  onAddSale,
  onSubtractInventory,
  onShowNotification
}: TablesViewProps) {
  const [selectedTableId, setSelectedTableId] = useState<string | null>(tables[0]?.id || null);
  const [takeoutActive, setTakeoutActive] = useState<boolean>(false);
  const [mobilePane, setMobilePane] = useState<'mesas' | 'comanda'>('mesas');
  
  // Create state for temporary checkout/comanda creation
  const [isCreatingOrder, setIsCreatingOrder] = useState<boolean>(false);
  const [selectedWaiterId, setSelectedWaiterId] = useState<string>('');
  const [selectedClientId, setSelectedClientId] = useState<string>('');
  const [customClientName, setCustomClientName] = useState<string>('');
  
  // Product Search / Selector States
  const [activeCategory, setActiveCategory] = useState<'Comidas' | 'Bebidas' | 'Postres' | 'Entradas' | 'Todos'>('Todos');
  const [productSearch, setProductSearch] = useState<string>('');
  const [customItemNote, setCustomItemNote] = useState<string>('');

  // Billing Flow States
  const [isBilling, setIsBilling] = useState<boolean>(false);
  const [paymentMethod, setPaymentMethod] = useState<'efectivo' | 'tarjeta' | 'transferencia'>('efectivo');
  const [discountPercent, setDiscountPercent] = useState<number>(0);

  // Active status lists
  const activeWaiters = staff.filter(s => s.role === 'mesero' && s.active);
  const activeChefs = staff.filter(s => s.role === 'chef' && s.active);

  // Active Table selection logic
  const selectedTable = tables.find(t => t.id === selectedTableId);
  const activeOrder = takeoutActive 
    ? orders.find(o => o.tableId === 'para_llevar' && o.status !== 'completed' && o.status !== 'canceled')
    : selectedTable?.currentOrderId 
      ? orders.find(o => o.id === selectedTable.currentOrderId)
      : null;

  // Initialize order wizard data helper
  const handleOpenNewOrderWizard = () => {
    setIsCreatingOrder(true);
    if (currentUser && currentUser.role === 'mesero') {
      setSelectedWaiterId(currentUser.id);
    } else {
      setSelectedWaiterId(activeWaiters[0]?.id || '');
    }
    setSelectedClientId('');
    setCustomClientName('');
  };

  // 1. CREATE COMPLETED TICKET ORDER
  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTableId && !takeoutActive) return;

    const waiter = staff.find(s => s.id === selectedWaiterId);
    let clientName = 'Público General';
    let clientId = undefined;

    if (selectedClientId === 'custom' && customClientName.trim()) {
      clientName = customClientName.trim();
    } else if (selectedClientId) {
      const clientObj = clients.find(c => c.id === selectedClientId);
      if (clientObj) {
        clientName = clientObj.name;
        clientId = clientObj.id;
      }
    }

    const newOrderId = `ord-${Date.now()}`;
    const newOrder: Order = {
      id: newOrderId,
      tableId: takeoutActive ? 'para_llevar' : selectedTableId!,
      tableNumber: takeoutActive ? undefined : selectedTable?.number,
      clientName,
      clientId,
      items: [],
      status: 'pending',
      waiterId: waiter?.id,
      waiterName: waiter?.name,
      total: 0,
      date: new Date().toISOString()
    };

    // Update global list of orders
    onUpdateOrders([...orders, newOrder]);

    // Update Table status to occupied
    if (!takeoutActive && selectedTableId) {
      const updatedTables = tables.map(t => {
        if (t.id === selectedTableId) {
          return { ...t, status: 'occupied' as const, currentOrderId: newOrderId };
        }
        return t;
      });
      onUpdateTables(updatedTables);
    }

    setIsCreatingOrder(false);
    setMobilePane('comanda');
    onShowNotification('Comanda iniciada con éxito. Agrega platillos.', 'success');
  };

  // 2. ADD PRODUCT TO ORDER
  const handleAddProductToOrder = (product: Product) => {
    if (!activeOrder) return;

    // Check if item already exists in cooking items
    const existingItemIndex = activeOrder.items.findIndex(
      item => item.productId === product.id && item.status === 'pending'
    );

    let updatedItems: OrderItem[] = [...activeOrder.items];

    if (existingItemIndex > -1) {
      updatedItems[existingItemIndex] = {
        ...updatedItems[existingItemIndex],
        quantity: updatedItems[existingItemIndex].quantity + 1
      };
    } else {
      updatedItems.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: 1,
        notes: customItemNote.trim() ? customItemNote.trim() : undefined,
        status: 'pending'
      });
    }

    setCustomItemNote(''); // clear note field

    const newTotal = updatedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const updatedOrders = orders.map(o => {
      if (o.id === activeOrder.id) {
        return {
          ...o,
          items: updatedItems,
          total: newTotal
        };
      }
      return o;
    });

    onUpdateOrders(updatedOrders);
  };

  // 3. REMOVE PRODUCT FROM ORDER
  const handleRemoveProductFromOrder = (index: number) => {
    if (!activeOrder) return;

    const targetItem = activeOrder.items[index];
    if (targetItem.status !== 'pending') {
      onShowNotification('Solo puedes eliminar platillos que no han sido pasados a cocina', 'warning');
      return;
    }

    const updatedItems = activeOrder.items.filter((_, i) => i !== index);
    const newTotal = updatedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const updatedOrders = orders.map(o => {
      if (o.id === activeOrder.id) {
        return {
          ...o,
          items: updatedItems,
          total: newTotal
        };
      }
      return o;
    });

    onUpdateOrders(updatedOrders);
  };

  // 4. KITCHEN FLOW TRIGGERS
  // Shifting pending to cooking
  const handleSendToKitchen = () => {
    if (!activeOrder || activeOrder.items.length === 0) return;

    const hasPending = activeOrder.items.some(item => item.status === 'pending');
    if (!hasPending) {
      onShowNotification('Todos los platillos ya están en preparación o servidos', 'warning');
      return;
    }

    const assignedChef = activeChefs[0] || staff.find(s => s.role === 'chef');

    const updatedItems = activeOrder.items.map(item => {
      if (item.status === 'pending') {
        return { ...item, status: 'cooking' as const };
      }
      return item;
    });

    const updatedOrders = orders.map(o => {
      if (o.id === activeOrder.id) {
        return {
          ...o,
          items: updatedItems,
          status: 'cooking' as const,
          chefId: assignedChef?.id,
          chefName: assignedChef?.name
        };
      }
      return o;
    });

    // Update Table state to serving
    if (!takeoutActive && selectedTableId) {
      onUpdateTables(tables.map(t => t.id === selectedTableId ? { ...t, status: 'serving' as const } : t));
    }

    onUpdateOrders(updatedOrders);
    onShowNotification('Platillos enviados a Cocina con éxito', 'success');
  };

  // Cooking to Ready (All cooking items finished)
  const handleMarkReadyToServe = () => {
    if (!activeOrder) return;

    const hasCooking = activeOrder.items.some(item => item.status === 'cooking');
    if (!hasCooking) {
      onShowNotification('No hay platillos cocinándose para preparar', 'warning');
      return;
    }

    const updatedItems = activeOrder.items.map(item => {
      if (item.status === 'cooking') {
        return { ...item, status: 'cooked' as const };
      }
      return item;
    });

    onUpdateOrders(orders.map(o => o.id === activeOrder.id ? { ...o, items: updatedItems } : o));
    onShowNotification('Comanda marcada como LISTA para ser entregada por el mesero', 'success');
  };

  // Served (All cooked to served)
  const handleMarkServed = () => {
    if (!activeOrder) return;

    const hasCooked = activeOrder.items.some(item => item.status === 'cooked');
    if (!hasCooked) {
      onShowNotification('No hay platillos listos para servir. Envía a cocina o cocina primero.', 'warning');
      return;
    }

    const updatedItems = activeOrder.items.map(item => {
      if (item.status === 'cooked' || item.status === 'cooking') {
        return { ...item, status: 'served' as const };
      }
      return item;
    });

    const updatedOrders = orders.map(o => {
      if (o.id === activeOrder.id) {
        return { ...o, items: updatedItems, status: 'served' as const };
      }
      return o;
    });

    onUpdateOrders(updatedOrders);
    onShowNotification('Todos los platillos marcados como servidos al cliente', 'success');
  };

  // Request billing ticket
  const handleRequestBill = () => {
    if (!activeOrder) return;

    const updatedOrders = orders.map(o => o.id === activeOrder.id ? { ...o, status: 'billing' as const } : o);
    
    if (!takeoutActive && selectedTableId) {
      onUpdateTables(tables.map(t => t.id === selectedTableId ? { ...t, status: 'billing' as const } : t));
    }

    onUpdateOrders(updatedOrders);
    onShowNotification('Estatus de la mesa cambiado a: Esperando Cuenta 📝', 'success');
  };

  // 5. CHECKOUT/SETTLE (Cerrar comanda y cobrar)
  const handleOpenBillingModal = () => {
    if (!activeOrder || activeOrder.items.length === 0) {
      onShowNotification('No puedes cobrar una comanda vacía', 'warning');
      return;
    }
    setIsBilling(true);
    setDiscountPercent(0);
  };

  const handleSettlePayment = () => {
    if (!activeOrder) return;

    // Double check inventory subtraction
    const itemsGrouped = activeOrder.items.map(item => ({
      productId: item.productId,
      qty: item.quantity
    }));

    // Trigger stock subtraction. Check if it succeeded
    const stockSuccess = onSubtractInventory(itemsGrouped);
    if (!stockSuccess) {
      onShowNotification('Error: Stock insuficiente en almacén para despachar esta receta.', 'warning');
      setIsBilling(false);
      return;
    }

    // Calculations
    const originalTotal = activeOrder.total;
    const finalTotal = Math.round(originalTotal * (1 - discountPercent / 100));
    
    // Estimate product recipe ingredient margins
    // Profit margin: Total price minus estimated raw ingredient cost.
    const averageProfitFactor = 0.65; // Estimated 65% profit markup
    const estimatedProfit = Math.round(finalTotal * averageProfitFactor);

    // Save actual Sale record
    const newSaleRecord = {
      id: `FAC-${Math.floor(1000 + Math.random() * 9000)}`,
      orderId: activeOrder.id,
      clientName: activeOrder.clientName || 'Público General',
      total: finalTotal,
      date: new Date().toISOString(),
      waiterName: activeOrder.waiterName || 'Sin asignar',
      paymentMethod,
      itemsCount: activeOrder.items.reduce((acc, i) => acc + i.quantity, 0),
      profit: estimatedProfit
    };

    onAddSale(newSaleRecord);

    // Update Clients Loyalty points if exists
    if (activeOrder.clientId) {
      const addedPoints = Math.floor(finalTotal * 0.1); // 10% points
      const updatedClients = clients.map(c => {
        if (c.id === activeOrder.clientId) {
          return {
            ...c,
            points: c.points + addedPoints,
            visits: c.visits + 1,
            totalSpent: c.totalSpent + finalTotal
          };
        }
        return c;
      });
      onUpdateClients(updatedClients);
      onShowNotification(`¡Cobro completado! Recibo generado. Se añadieron ${addedPoints} puntos de lealtad.`, 'success');
    } else {
      onShowNotification('¡Cobro completado! Transacción cerrada y stock actualizado.', 'success');
    }

    // Complete the Order internally
    const updatedOrders = orders.map(o => {
      if (o.id === activeOrder.id) {
        return {
          ...o,
          status: 'completed' as const,
          paymentMethod,
          discount: discountPercent > 0 ? discountPercent : undefined,
          total: finalTotal
        };
      }
      return o;
    });
    onUpdateOrders(updatedOrders);

    // Free the Table
    if (!takeoutActive && selectedTableId) {
      const updatedTables = tables.map(t => {
        if (t.id === selectedTableId) {
          return { ...t, status: 'free' as const, currentOrderId: undefined };
        }
        return t;
      });
      onUpdateTables(updatedTables);
    }

    setIsBilling(false);
    setTakeoutActive(false);
  };

  const handleCancelOrder = () => {
    if (!activeOrder) return;
    if (confirm('¿Estás seguro de que deseas cancelar esta comanda de forma permanente?')) {
      const updatedOrders = orders.map(o => {
        if (o.id === activeOrder.id) {
          return { ...o, status: 'canceled' as const };
        }
        return o;
      });

      onUpdateOrders(updatedOrders);

      if (!takeoutActive && selectedTableId) {
        onUpdateTables(tables.map(t => t.id === selectedTableId ? { ...t, status: 'free' as const, currentOrderId: undefined } : t));
      }

      onShowNotification('Mesa liberada e item cancelado sin cargo.', 'warning');
    }
  };

  // Filter products by category & search string
  const filteredProducts = products.filter(p => {
    const matchesCategory = activeCategory === 'Todos' || p.category === activeCategory;
    const matchesSearch = p.name.toLowerCase().includes(productSearch.toLowerCase()) || 
                          p.description.toLowerCase().includes(productSearch.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-4 sm:space-y-6 pb-6">
      {/* Title Area */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-display font-bold text-slate-100 tracking-tight">Salón de Mesas y Comandas</h2>
          <p className="text-[11px] sm:text-xs text-slate-400">Toca una mesa para abrir comanda, despachar a cocina y cobrar.</p>
        </div>
        
        {/* Toggle para Takeout */}
        <div className="flex bg-white/5 border border-white/5 rounded-xl p-1 gap-1.5 w-full sm:w-auto self-start">
          <button
            onClick={() => { setTakeoutActive(false); setSelectedTableId(tables[0]?.id || null); setMobilePane('mesas'); }}
            className={`flex-1 sm:flex-none px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              !takeoutActive 
                ? 'bg-gradient-to-r from-orange-500/20 to-red-650/20 border border-orange-500/20 text-orange-400 shadow-xs' 
                : 'border border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Servicio en Mesas
          </button>
          <button
            onClick={() => { setTakeoutActive(true); setSelectedTableId(null); setMobilePane('comanda'); }}
            className={`flex-1 sm:flex-none px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              takeoutActive 
                ? 'bg-gradient-to-r from-orange-500/20 to-red-650/20 border border-orange-500/20 text-orange-400 shadow-xs' 
                : 'border border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Comida para Llevar
          </button>
        </div>
      </div>

      {/* Dynamic mobile switcher panel selector */}
      <div className="flex lg:hidden bg-slate-950/85 border border-white/10 p-1 rounded-2xl gap-1 w-full select-none">
        <button
          type="button"
          onClick={() => setMobilePane('mesas')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition duration-150 flex items-center justify-center gap-1.5 cursor-pointer ${
            mobilePane === 'mesas'
              ? 'bg-gradient-to-r from-orange-500 to-red-650 hover:from-orange-550 border border-orange-400/10 text-white shadow-md shadow-orange-500/10'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <span>🏠 Plano de Mesas</span>
          <span className="text-[10px] bg-white/10 text-slate-200 px-1.5 py-0.5 rounded-full font-mono font-bold">
            {tables.length}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setMobilePane('comanda')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition duration-155 flex items-center justify-center gap-1.5 cursor-pointer ${
            mobilePane === 'comanda'
              ? 'bg-gradient-to-r from-orange-500 to-red-650 hover:from-orange-550 border border-orange-400/10 text-white shadow-md shadow-orange-500/10'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <span>📋 Detalle Comanda</span>
          {activeOrder ? (
            <span className="text-[10px] bg-orange-650/45 text-orange-300 border border-orange-500/20 px-1.5 py-0.5 rounded-md font-bold font-mono">
              ${activeOrder.total}
            </span>
          ) : (
            <span className="text-[10px] bg-white/5 text-slate-500 px-1.5 py-0.5 rounded-full font-mono">
              Vacía
            </span>
          )}
        </button>
      </div>

      {/* Grid Layout: Left Room Table Map / Right active comanda */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* 1. ROOM TABLE GRID AND STATE OVERVIEW (LEFT 7 COLUMNS) */}
        {!takeoutActive ? (
          <div className={`lg:col-span-7 bg-white/3 backdrop-blur-md rounded-3xl p-4 sm:p-6 border border-white/5 shadow-lg space-y-6 ${mobilePane === 'mesas' ? 'block' : 'hidden lg:block'}`}>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-400 uppercase tracking-wider">
              <span>Distribución del Restaurante</span>
              <div className="flex items-center gap-1.5 text-[10px]">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Libre
                <span className="w-2 h-2 rounded-full bg-orange-500"></span> Esperando
                <span className="w-2 h-2 rounded-full bg-blue-500"></span> Servido
                <span className="w-2 h-2 rounded-full bg-purple-500"></span> Cuenta
              </div>
            </div>

            {/* Simulated Room Grid Layout */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {tables.map((table) => {
                const isSelected = selectedTableId === table.id;
                const orderObj = orders.find(o => o.id === table.currentOrderId);
                
                // Color badges depending on status
                let stateColor = 'bg-white/5 hover:bg-white/10 border-white/5 text-slate-300';
                if (table.status === 'occupied') stateColor = 'bg-orange-500/10 hover:bg-orange-500/15 border-orange-500/20 text-orange-300';
                if (table.status === 'serving') stateColor = 'bg-blue-500/10 hover:bg-blue-500/15 border-blue-500/20 text-blue-300';
                if (table.status === 'billing') stateColor = 'bg-purple-500/10 hover:bg-purple-500/15 border-purple-500/20 text-purple-300';

                return (
                  <button
                    key={table.id}
                    onClick={() => { setSelectedTableId(table.id); setTakeoutActive(false); setMobilePane('comanda'); }}
                    className={`aspect-square rounded-2xl border p-4 transition-all duration-200 flex flex-col justify-between text-left focus:outline-none cursor-pointer ${stateColor} ${
                      isSelected ? 'ring-2 ring-orange-500/50 border-orange-500/30 scale-[1.02] shadow-[0_0_15px_rgba(249,115,22,0.15)]' : ''
                    }`}
                  >
                    <div className="flex justify-between items-center w-full">
                      <span className="text-md font-display font-extrabold font-mono text-white">Mesa {table.number}</span>
                      <Users className="w-3.5 h-3.5 opacity-60 text-slate-400" />
                    </div>

                    <div className="space-y-1 mt-4">
                      <p className="text-xs font-semibold font-mono text-slate-400">{table.capacity} Personas</p>
                      {orderObj ? (
                        <div className="space-y-0.5">
                          <p className="text-[10px] truncate max-w-[110px] font-medium text-slate-300">{orderObj.clientName}</p>
                          <p className="text-[10px] font-mono font-bold text-white">${orderObj.total} mxn</p>
                        </div>
                      ) : (
                        <p className="text-[10px] font-medium text-slate-500">Mesa disponible</p>
                      )}
                    </div>

                    {/* Status Badge */}
                    <span className={`self-start text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-md mt-2 border ${
                      table.status === 'free' ? 'bg-emerald-500/15 border-emerald-500/20 text-emerald-400' :
                      table.status === 'occupied' ? 'bg-orange-500/15 border-orange-500/20 text-orange-400 animate-pulse' :
                      table.status === 'serving' ? 'bg-blue-500/15 border-blue-500/20 text-blue-400' :
                      'bg-purple-500/15 border-purple-500/20 text-purple-400'
                    }`}>
                      {table.status === 'free' ? 'Libre' :
                       table.status === 'occupied' ? 'Esperando Comida' :
                       table.status === 'serving' ? 'En Servicio' :
                       'Pedir Cuenta'}
                    </span>
                  </button>
                );
              })}
            </div>
            
            {/* Quick Summary of Table states */}
            <div className="grid grid-cols-3 gap-2 text-center pt-3 border-t border-white/5">
              <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/15 rounded-xl">
                <p className="text-[10px] text-slate-400 font-semibold uppercase">Libres</p>
                <p className="text-md font-extrabold text-emerald-400 font-mono">{tables.filter(t => t.status === 'free').length}</p>
              </div>
              <div className="p-2.5 bg-blue-500/10 border border-blue-500/15 rounded-xl">
                <p className="text-[10px] text-slate-400 font-semibold uppercase">Ocupadas</p>
                <p className="text-md font-extrabold text-blue-400 font-mono">{tables.filter(t => t.status !== 'free').length}</p>
              </div>
              <div className="p-2.5 bg-white/5 border border-white/5 rounded-xl">
                <p className="text-[10px] text-slate-400 font-semibold uppercase">Meseros Activos</p>
                <p className="text-md font-extrabold text-slate-200 font-mono">{activeWaiters.length}</p>
              </div>
            </div>
          </div>
        ) : (
          /* Takeout view placeholder side card */
          <div className={`lg:col-span-7 bg-white/3 backdrop-blur-md rounded-3xl p-6 border border-white/5 shadow-lg space-y-4 ${mobilePane === 'mesas' ? 'block' : 'hidden lg:block'}`}>
            <div className="flex items-center justify-between">
              <h3 className="text-md font-display font-bold text-white">Servicio Para Llevar</h3>
              <span className="px-2 py-0.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded text-xs font-semibold">Mostrador</span>
            </div>
            <p className="text-xs text-slate-400">Aquí puedes registrar pedidos rápidos para entregar en barra o reparto a domicilio sin asignar mesa.</p>

            {/* Look for active takeout order */}
            {activeOrder ? (
              <div className="p-4 bg-white/5 rounded-xl border border-dashed border-white/10 text-center space-y-1">
                <p className="text-xs font-semibold text-white">Pedido Activo: {activeOrder.clientName}</p>
                <p className="text-[11px] text-slate-400 font-mono">ID: {activeOrder.id} • Total: ${activeOrder.total} mxn</p>
              </div>
            ) : (
              <div className="p-8 text-center bg-white/5 rounded-xl border border-white/5 space-y-3">
                <Coffee className="w-8 h-8 mx-auto text-slate-400 animate-bounce" />
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-slate-300">No hay pedidos de mostrador activos</p>
                  <p className="text-[11px] text-slate-550">Comienza uno rápido con el botón de la derecha.</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 2. COMANDA TICKET SUMMARY / ORDER DETAIL PANEL (RIGHT 5 COLUMNS) */}
        <div className={`lg:col-span-5 flex flex-col gap-4 ${mobilePane === 'comanda' ? 'block' : 'hidden lg:block'}`}>
          
          {/* Active order card */}
          {activeOrder ? (
            <div className="bg-white/4 backdrop-blur-md rounded-3xl border border-white/5 shadow-xl overflow-hidden flex flex-col">
              
              {/* Comanda Header */}
              <div className="p-4 bg-white/[0.04] text-white space-y-2 border-b border-white/10">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <UtensilsCrossed className="w-4 h-4 text-orange-400" />
                    <span className="text-sm font-display font-extrabold tracking-wide text-white">
                      {takeoutActive ? 'PARA LLEVAR' : `MESA ${selectedTable?.number}`}
                    </span>
                  </div>
                  <span className={`px-2 py-0.5 text-[10px] font-extrabold uppercase rounded-lg tracking-wider border ${
                    activeOrder.status === 'pending' ? 'bg-amber-500/15 border-amber-500/20 text-amber-400' :
                    activeOrder.status === 'cooking' ? 'bg-orange-500/15 border-orange-500/20 text-orange-400 animate-pulse' :
                    activeOrder.status === 'served' ? 'bg-blue-500/15 border-blue-500/20 text-blue-400' :
                    'bg-purple-500/15 border-purple-500/20 text-purple-400'
                  }`}>
                    {activeOrder.status === 'pending' ? 'Pendiente' :
                     activeOrder.status === 'cooking' ? 'Preparando' :
                     activeOrder.status === 'served' ? 'Servido' :
                     'Cobro Pendiente'}
                  </span>
                </div>

                <div className="flex justify-between items-end text-xs text-slate-300">
                  <div className="space-y-0.5">
                    <p className="flex items-center gap-1"><span className="text-slate-500">Cliente:</span> <strong className="text-white font-semibold">{activeOrder.clientName}</strong></p>
                    <p className="flex items-center gap-1"><span className="text-slate-500">Mesero:</span> <strong className="text-white font-semibold">{activeOrder.waiterName}</strong></p>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-orange-500" /> 
                    {new Date(activeOrder.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>

              {/* Items List */}
              <div className="p-4 divide-y divide-white/5 max-h-72 overflow-y-auto min-h-48 scrollbar-thin">
                {activeOrder.items.length === 0 ? (
                  <div className="py-12 text-center text-slate-400 space-y-2">
                    <MenuSquare className="w-10 h-10 text-slate-500 mx-auto animate-pulse" />
                    <div className="space-y-0.5">
                      <p className="text-xs font-semibold text-slate-200">La comanda está vacía</p>
                      <p className="text-[11px] text-slate-500">Agrega productos del buscador abajo.</p>
                    </div>
                  </div>
                ) : (
                  activeOrder.items.map((item, index) => (
                    <div key={index} className="py-2.5 flex items-start justify-between gap-2 first:pt-0 last:pb-0">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-white text-xs bg-white/10 px-1.5 py-0.5 rounded">
                            {item.quantity}x
                          </span>
                          <p className="text-xs font-semibold text-white leading-tight">{item.name}</p>
                        </div>
                        {item.notes && <p className="text-[10px] text-slate-400 italic">Nota: "{item.notes}"</p>}
                        
                        {/* Cooking/Served Item Status Mini badge */}
                        <span className={`inline-block text-[9px] font-semibold rounded px-1.5 py-0.5 mt-1 border ${
                          item.status === 'pending' ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' :
                          item.status === 'cooking' ? 'bg-orange-500/10 border-orange-500/20 text-orange-400' :
                          item.status === 'cooked' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 animate-pulse' :
                          'bg-blue-500/10 border-blue-500/20 text-blue-400'
                        }`}>
                          {item.status === 'pending' ? 'Por enviar' :
                           item.status === 'cooking' ? 'En estufa 🍳' :
                           item.status === 'cooked' ? 'Listo' :
                           'Servido'}
                        </span>
                      </div>

                      <div className="text-right flex flex-col items-end gap-1.5">
                        <span className="text-xs font-bold text-slate-100 font-mono">${(item.price * item.quantity).toLocaleString()}</span>
                        {item.status === 'pending' && (
                          <button 
                            onClick={() => handleRemoveProductFromOrder(index)}
                            className="p-1 text-slate-400 hover:text-rose-450 transition-colors cursor-pointer"
                            title="Quitar"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Total Summary */}
              <div className="p-4 bg-white/2 border-t border-white/5 space-y-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="font-semibold text-slate-400">Monto Subtotal:</span>
                  <span className="font-mono font-bold text-lg text-white">${activeOrder.total.toLocaleString()} MXN</span>
                </div>

                {/* Main operational state steps / Actions buttons */}
                <div className="flex flex-col gap-2">
                  
                  {activeOrder.items.some(item => item.status === 'pending') && (
                    <button
                      onClick={handleSendToKitchen}
                      className="w-full py-2.5 bg-emerald-650 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-md shadow-emerald-500/10 border border-white/5 cursor-pointer"
                    >
                      Enviar Comanda a Cocina 🍳
                    </button>
                  )}

                  {activeOrder.items.some(item => item.status === 'cooking') && (
                    <button
                      onClick={handleMarkReadyToServe}
                      className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition animate-pulse shadow-md shadow-blue-500/10 border border-white/5 cursor-pointer"
                    >
                      Marcar todo Listo para Mesero 🍽️
                    </button>
                  )}

                  {activeOrder.items.some(item => item.status === 'cooked') && (
                    <button
                      onClick={handleMarkServed}
                      className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition shadow-md shadow-indigo-500/10 border border-white/5 cursor-pointer"
                    >
                      Platillo Servido a Mesa ✔️
                    </button>
                  )}

                  <div className="grid grid-cols-2 gap-2 mt-1">
                    {activeOrder.status !== 'billing' && (
                      <button
                        onClick={handleRequestBill}
                        disabled={activeOrder.items.length === 0}
                        className="py-1.5 border border-white/5 hover:bg-white/5 text-slate-300 rounded-lg text-[11px] font-semibold transition disabled:opacity-40 cursor-pointer"
                      >
                        Pedir Cuenta (Ticket)
                      </button>
                    )}

                    <button
                      onClick={handleOpenBillingModal}
                      disabled={activeOrder.items.length === 0}
                      className="py-1.5 bg-gradient-to-r from-orange-500 to-red-650 hover:from-orange-655 text-white rounded-lg text-[11px] font-bold transition flex items-center justify-center gap-1 shadow-md shadow-orange-500/5 disabled:opacity-40 col-span-2 sm:col-span-1 border border-white/5 cursor-pointer"
                    >
                      <Calculator className="w-3.5 h-3.5" />
                      Cobrar Cuenta
                    </button>
                  </div>

                  <button
                    onClick={handleCancelOrder}
                    className="w-full py-1 text-center text-rose-400 hover:text-rose-300 text-[10px] font-medium mt-1 hover:underline cursor-pointer"
                  >
                    Borrar y Cancelar Cuenta Permanente
                  </button>
                </div>
              </div>

              {/* SEARCH & ADD PRODUCT TO COMANDA */}
              <div className="p-4 border-t border-white/5 bg-slate-950/20 space-y-3">
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-500" />
                    <input
                      type="text"
                      placeholder="Buscar platillo en menú..."
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      className="w-full pl-8 pr-3 py-1.5 bg-white/5 border border-white/5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-orange-500 rounded-xl"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Nota (ej. sin cebolla)"
                    value={customItemNote}
                    onChange={(e) => setCustomItemNote(e.target.value)}
                    className="w-2/5 px-2 py-1.5 bg-white/5 border border-white/5 text-[11px] text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-orange-500 rounded-xl"
                  />
                </div>

                {/* Category selectors */}
                <div className="flex gap-1 overflow-x-auto pb-1 text-[10px] scrollbar-none font-semibold">
                  {(['Todos', 'Comidas', 'Bebidas', 'Postres', 'Entradas'] as const).map(cat => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setActiveCategory(cat)}
                      className={`px-2.5 py-1 rounded-full transition shrink-0 cursor-pointer ${
                        activeCategory === cat ? 'bg-gradient-to-r from-orange-500 to-red-655 text-white' : 'bg-white/5 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* Product Search results map */}
                <div className="grid grid-cols-1 gap-1.5 max-h-48 overflow-y-auto pr-1">
                  {filteredProducts.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleAddProductToOrder(p)}
                      className="flex items-center justify-between p-2 rounded-xl bg-white/2 hover:bg-white/5 text-left transition border border-transparent hover:border-white/5 focus:outline-none cursor-pointer"
                    >
                      <div className="space-y-0.5 max-w-[70%]">
                        <p className="text-xs font-semibold text-white truncate">{p.name}</p>
                        <p className="text-[10px] text-slate-400 truncate">{p.description}</p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-mono font-bold text-orange-400">${p.price}</span>
                        <Plus className="w-3.5 h-3.5 text-slate-300 bg-white/5 p-0.5 border border-white/5 rounded-md" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>

            </div>
          ) : (
            /* Blank state: No active order in selected table */
            <div className="bg-white/3 backdrop-blur-md rounded-2xl p-6 border border-white/5 shadow-lg text-center space-y-4">
              <div className="p-3 bg-white/5 rounded-full w-12 h-12 mx-auto flex items-center justify-center text-slate-400 border border-white/5">
                <UtensilsCrossed className="w-6 h-6 text-orange-400" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-display font-bold text-white">
                  {takeoutActive ? 'Servicio de Mostrador' : `Mesa vacía (${selectedTable?.number ? `Mesa ${selectedTable.number}` : 'Navegar mesas'})`}
                </h4>
                <p className="text-xs text-slate-400">No hay comanda de consumo activa para este canal de venta.</p>
              </div>

              <button
                onClick={handleOpenNewOrderWizard}
                className="w-full py-2.5 bg-gradient-to-br from-orange-500 to-red-655 hover:from-orange-600 hover:to-red-700 text-white rounded-xl text-xs font-bold tracking-wide transition duration-150 flex items-center justify-center gap-1.5 focus:outline-none border border-white/5 cursor-pointer shadow-lg shadow-orange-550/10"
              >
                <Plus className="w-4 h-4" />
                Iniciar Nueva Comanda
              </button>
            </div>
          )}

        </div>

      </div>

      {/* MODAL 1: NEW ORDER WIZARD */}
      {isCreatingOrder && (
        <div className="fixed inset-0 bg-slate-950/80 flex items-center justify-center p-4 z-50 animate-fade-in backdrop-blur-md">
          <div className="bg-slate-900 border border-white/10 rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-4 text-white">
            <div className="flex justify-between items-center pb-2 border-b border-white/10">
              <h3 className="text-md font-display font-bold text-white">Iniciar Nueva Comanda</h3>
              <button 
                type="button"
                onClick={() => setIsCreatingOrder(false)}
                className="text-slate-400 hover:text-slate-200 text-sm font-semibold cursor-pointer"
              >
                Cancelar
              </button>
            </div>

            <form onSubmit={handleCreateOrder} className="space-y-4 text-xs">
              
              {/* Context info banner */}
              <div className="p-3 bg-white/5 border border-white/5 rounded-xl space-y-1">
                <p className="font-semibold text-orange-400 text-[11px] uppercase">Modo de consumo:</p>
                <p className="text-slate-300">
                  {takeoutActive ? '🍔 Pedido rápido para llevar / mostrador' : `🪑 Servicio en mesa - Mesa #${selectedTable?.number} (Capacidad: ${selectedTable?.capacity} personas)`}
                </p>
              </div>

               {/* Waiter assignment */}
              <div className="space-y-1">
                <label className="font-medium text-slate-300">Asignar Mesero(a) encargada:</label>
                {currentUser && currentUser.role === 'mesero' ? (
                  <div className="p-2.5 bg-orange-500/10 border border-orange-500/20 rounded-xl text-orange-300 font-bold text-xs flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                      <span>Sesión activa: <strong className="text-white">{currentUser.name}</strong></span>
                    </div>
                    <span className="text-[9px] bg-orange-500/20 text-orange-200 px-1.5 py-0.5 rounded font-mono uppercase font-extrabold tracking-wider">MESERO</span>
                  </div>
                ) : (
                  <select
                    required
                    value={selectedWaiterId}
                    onChange={(e) => setSelectedWaiterId(e.target.value)}
                    className="w-full p-2.5 bg-slate-950 border border-white/10 text-slate-200 rounded-xl focus:outline-none font-semibold cursor-pointer"
                  >
                    <option value="" className="bg-slate-950">-- Selecciona Mesero(a) --</option>
                    {activeWaiters.map(waiter => (
                      <option key={waiter.id} value={waiter.id} className="bg-slate-950">{waiter.name}</option>
                    ))}
                  </select>
                )}
              </div>

              {/* Client assignment */}
              <div className="space-y-1">
                <label className="font-medium text-slate-300">Asociar Cliente (Opcional):</label>
                <select
                  value={selectedClientId}
                  onChange={(e) => setSelectedClientId(e.target.value)}
                  className="w-full p-2.5 bg-slate-950 border border-white/10 text-slate-200 rounded-xl focus:outline-none font-semibold cursor-pointer"
                >
                  <option value="" className="bg-slate-950">Público General (Sin registrar)</option>
                  {clients.map(client => (
                    <option key={client.id} value={client.id} className="bg-slate-950">{client.name} ({client.phone} | {client.points} pts)</option>
                  ))}
                  <option value="custom" className="bg-slate-950 text-orange-400 font-bold">+ Registrar Nombre Manual</option>
                </select>
              </div>

              {/* If manual input is selected */}
              {selectedClientId === 'custom' && (
                <div className="space-y-1">
                  <label className="font-medium text-slate-300">Nombre del Cliente:</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Juan Pérez"
                    value={customClientName}
                    onChange={(e) => setCustomClientName(e.target.value)}
                    className="w-full p-2.5 bg-slate-950 border border-white/10 text-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-orange-500 font-semibold"
                  />
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 bg-gradient-to-r from-orange-500 to-red-655 hover:from-orange-600 text-white border border-white/5 rounded-xl font-bold text-xs transition mt-2 cursor-pointer shadow-lg shadow-orange-500/10"
              >
                Crear Ticket y Salón Abierto
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: BILLING / CHECKOUT SETTLEMENT */}
      {isBilling && activeOrder && (
        <div className="fixed inset-0 bg-slate-950/80 flex items-center justify-center p-4 z-50 animate-fade-in backdrop-blur-md">
          <div className="bg-slate-900 border border-white/10 rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-4 text-white">
            
            <div className="flex justify-between items-center pb-2 border-b border-white/10">
              <h3 className="text-md font-display font-bold text-white">Cierre de Caja y Cobro</h3>
              <button 
                type="button"
                onClick={() => setIsBilling(false)}
                className="text-slate-400 hover:text-slate-200 text-sm font-semibold cursor-pointer"
              >
                Cerrar
              </button>
            </div>

            <div className="space-y-3 text-xs">
              
              {/* Order breakdown */}
              <div className="p-4 bg-white/5 border border-white/5 rounded-xl space-y-2">
                <div className="flex justify-between font-bold border-b border-white/10 pb-1.5 mb-1.5 uppercase text-slate-400">
                  <span>Detalle de Cuenta:</span>
                  <span className="text-[10px] font-mono">{activeOrder.id}</span>
                </div>
                {activeOrder.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-slate-300">
                    <span>{item.quantity}x {item.name}</span>
                    <span className="font-mono font-medium">${(item.price * item.quantity).toLocaleString()}</span>
                  </div>
                ))}
              </div>

              {/* Payment selection */}
              <div className="space-y-1.5">
                <label className="font-medium text-slate-300">Método de cobro preferido:</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('efectivo')}
                    className={`p-2.5 rounded-xl border flex flex-col items-center justify-center font-semibold text-center transition cursor-pointer ${
                      paymentMethod === 'efectivo' ? 'border-orange-500 bg-orange-500/10 text-orange-400' : 'border-white/5 bg-white/2 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Coins className="w-4 h-4 mb-1" />
                    <span>Efectivo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('tarjeta')}
                    className={`p-2.5 rounded-xl border flex flex-col items-center justify-center font-semibold text-center transition cursor-pointer ${
                      paymentMethod === 'tarjeta' ? 'border-orange-500 bg-orange-500/10 text-orange-400' : 'border-white/5 bg-white/2 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <CreditCard className="w-4 h-4 mb-1" />
                    <span>Tarjeta</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('transferencia')}
                    className={`p-2.5 rounded-xl border flex flex-col items-center justify-center font-semibold text-center transition cursor-pointer ${
                      paymentMethod === 'transferencia' ? 'border-orange-500 bg-orange-500/10 text-orange-400' : 'border-white/5 bg-white/2 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <CircleDot className="w-4 h-4 mb-1" />
                    <span>SPEI CoDi</span>
                  </button>
                </div>
              </div>

              {/* Discounts selection */}
              <div className="space-y-1.5">
                <label className="font-medium text-slate-300">Aplicar Descuento de Cortesía:</label>
                <div className="grid grid-cols-4 gap-2">
                  {[0, 10, 15, 20].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setDiscountPercent(pct)}
                      className={`p-1.5 rounded-lg border text-center font-mono cursor-pointer ${
                        discountPercent === pct ? 'border-orange-500 bg-orange-500 text-white font-bold' : 'border-white/5 text-slate-400 hover:bg-white/5 hover:text-slate-200'
                      }`}
                    >
                      {pct === 0 ? 'Sin desc.' : `${pct}%`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Calculation panel */}
              <div className="p-3 bg-slate-950 border border-white/5 text-white rounded-xl space-y-2 mt-4">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Total original:</span>
                  <span className="font-mono text-slate-300 font-semibold">${activeOrder.total.toLocaleString()} MXN</span>
                </div>
                {discountPercent > 0 && (
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-rose-400 font-medium">Cortesía ({discountPercent}% desc):</span>
                    <span className="font-mono text-rose-300 font-semibold">-${Math.round(activeOrder.total * (discountPercent/100))}</span>
                  </div>
                )}
                <div className="flex justify-between items-center border-t border-white/10 pt-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">A Cobrar Total:</span>
                  <span className="font-mono text-lg font-extrabold text-emerald-400">
                    ${Math.round(activeOrder.total * (1 - discountPercent / 100)).toLocaleString()} MXN
                  </span>
                </div>
              </div>

              {/* loyalty warning info */}
              {activeOrder.clientId && (
                <div className="p-2.5 bg-amber-500/10 border border-amber-500/20 rounded-lg text-[11px] text-amber-300">
                  ⚠️ Este cliente recibirá <strong>{Math.floor(activeOrder.total * (1 - discountPercent / 100) * 0.1)} puntos</strong> en el monedero Club Cliente Frecuente al cerrar el cobro.
                </div>
              )}

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsBilling(false)}
                  className="w-1/3 py-2 bg-white/5 border border-white/5 hover:bg-white/10 text-slate-300 rounded-lg font-semibold text-[11px] transition cursor-pointer"
                >
                  Regresar
                </button>
                <button
                  type="button"
                  onClick={handleSettlePayment}
                  className="w-2/3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-[11px] transition flex items-center justify-center gap-1.5 shadow-md shadow-emerald-500/10 border border-white/5 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  Registrar Cobro y Sellar
                </button>
              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
