/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  UtensilsCrossed, 
  Package, 
  Users, 
  UserCheck, 
  Clock, 
  Bell,
  CheckCircle,
  AlertTriangle,
  Lock,
  Unlock,
  LogOut,
  User
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Models & initial data
import { Table, Order, Product, Staff, Client, Sale, ShiftSchedule, InventoryItem } from './types';
import { 
  INITIAL_TABLES, 
  INITIAL_ORDERS, 
  INITIAL_PRODUCTS, 
  INITIAL_STAFF, 
  INITIAL_CLIENTS, 
  INITIAL_SALES, 
  INITIAL_SHIFTS 
  , INITIAL_INVENTORY
} from './data';

// Modular view components
import DashboardView from './components/DashboardView';
import TablesView from './components/TablesView';
import InventoryView from './components/InventoryView';
import StaffView from './components/StaffView';
import ClientsView from './components/ClientsView';

interface ToastNotification {
  id: string;
  message: string;
  type: 'success' | 'warning';
}

export default function App() {
  // Navigation Routing State
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  // Real-time server clock
  const [currentTime, setCurrentTime] = useState<string>('');

  // Settle States
  const [tables, setTables] = useState<Table[]>(() => {
    const saved = localStorage.getItem('sabor_tables');
    return saved ? JSON.parse(saved) : INITIAL_TABLES;
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('sabor_orders');
    return saved ? JSON.parse(saved) : INITIAL_ORDERS;
  });

  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('sabor_products');
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });

  const [inventory, setInventory] = useState<InventoryItem[]>(() => {
    const saved = localStorage.getItem('sabor_inventory');
    return saved ? JSON.parse(saved) : INITIAL_INVENTORY;
  });

  const [staff, setStaff] = useState<Staff[]>(() => {
    const saved = localStorage.getItem('sabor_staff');
    return saved ? JSON.parse(saved) : INITIAL_STAFF;
  });

  const [clients, setClients] = useState<Client[]>(() => {
    const saved = localStorage.getItem('sabor_clients');
    return saved ? JSON.parse(saved) : INITIAL_CLIENTS;
  });

  const [sales, setSales] = useState<Sale[]>(() => {
    const saved = localStorage.getItem('sabor_sales');
    return saved ? JSON.parse(saved) : INITIAL_SALES;
  });

  const [shifts, setShifts] = useState<ShiftSchedule[]>(() => {
    const saved = localStorage.getItem('sabor_shifts');
    return saved ? JSON.parse(saved) : INITIAL_SHIFTS;
  });

  // Slide Notification Banner list
  const [notifications, setNotifications] = useState<ToastNotification[]>([]);

  // Session User access state
  const [currentUser, setCurrentUser] = useState<Staff | null>(() => {
    const saved = localStorage.getItem('sabor_session_user');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { return null; }
    }
    // Default to Laura Peña as Administrator initially for smooth demo exploration
    return INITIAL_STAFF.find(s => s.role === 'admin') || INITIAL_STAFF[0] || null;
  });

  // State for login form fields
  const [loginStaffId, setLoginStaffId] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Update clock effect
  useEffect(() => {
    const timer = setInterval(() => {
      const d = new Date();
      setCurrentTime(d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Sync session state to storage & restrict tab for waiters
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('sabor_session_user', JSON.stringify(currentUser));
      if (currentUser.role === 'mesero') {
        setActiveTab('mesas');
      }
    } else {
      localStorage.removeItem('sabor_session_user');
    }
  }, [currentUser]);

  // Save states modifications systematically in local Storage
  useEffect(() => { localStorage.setItem('sabor_tables', JSON.stringify(tables)); }, [tables]);
  useEffect(() => { localStorage.setItem('sabor_orders', JSON.stringify(orders)); }, [orders]);
  useEffect(() => { localStorage.setItem('sabor_products', JSON.stringify(products)); }, [products]);
  useEffect(() => { localStorage.setItem('sabor_inventory', JSON.stringify(inventory)); }, [inventory]);
  useEffect(() => { localStorage.setItem('sabor_staff', JSON.stringify(staff)); }, [staff]);
  useEffect(() => { localStorage.setItem('sabor_clients', JSON.stringify(clients)); }, [clients]);
  useEffect(() => { localStorage.setItem('sabor_sales', JSON.stringify(sales)); }, [sales]);
  useEffect(() => { localStorage.setItem('sabor_shifts', JSON.stringify(shifts)); }, [shifts]);

  // Raise system notification helper
  const triggerNotification = (message: string, type: 'success' | 'warning') => {
    const id = Date.now().toString();
    setNotifications(prev => [...prev, { id, message, type }]);

    // auto-repress after 3.5 seconds
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 3800);
  };

  // CHECKOUT RECIPE DEPLENISH / DECREMENT RAW STOCK LOGISTICS
  const handleSubtractInventoryOnSale = (itemsToDischarge: { productId: string; qty: number }[]): boolean => {
    // 1. Copy ingredients map for safety check
    const updatedInventory = [...inventory];
    let isSufficientStock = true;

    // Loop through custom sale lines 
    for (const saleLine of itemsToDischarge) {
      const product = products.find(p => p.id === saleLine.productId);
      if (!product) continue;

      // Product might have zero ingredients declared (direct sale of desserts or water)
      if (!product.ingredients || product.ingredients.length === 0) continue;

      // Deduct recipe elements
      for (const ingredientFormula of product.ingredients) {
        const stockItemIndex = updatedInventory.findIndex(i => i.id === ingredientFormula.inventoryItemId);
        if (stockItemIndex === -1) continue;

        const totalUsed = ingredientFormula.quantityRequired * saleLine.qty;
        
        // Stock block check
        if (updatedInventory[stockItemIndex].qty < totalUsed) {
          isSufficientStock = false;
          // Trigger low-level stocking warning toast
          triggerNotification(`Stock insuficiente de: ${updatedInventory[stockItemIndex].name}`, 'warning');
          break;
        }

        // Deduct from temporary copy
        updatedInventory[stockItemIndex] = {
          ...updatedInventory[stockItemIndex],
          qty: parseFloat((updatedInventory[stockItemIndex].qty - totalUsed).toFixed(2))
        };
      }

      if (!isSufficientStock) break;
    }

    if (isSufficientStock) {
      setInventory(updatedInventory);
      return true;
    }
    return false;
  };

  // Safe manual override inventory surcharger
  const handleAddSaleRecord = (newSale: Sale) => {
    setSales(prev => [newSale, ...prev]);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginStaffId) {
      triggerNotification('Por favor, selecciona un integrante del personal.', 'warning');
      return;
    }
    
    const user = staff.find(s => s.id === loginStaffId);
    if (!user) {
      triggerNotification('Empleado no registrado.', 'warning');
      return;
    }

    const correctPassword = user.password || '1234';
    if (loginPassword === correctPassword) {
      setCurrentUser(user);
      setLoginPassword('');
      triggerNotification(`¡Bienvenido al sistema, ${user.name}!`, 'success');
    } else {
      triggerNotification('Clave incorrecta. Por favor intente de nuevo.', 'warning');
    }
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#08080a] text-slate-200 flex flex-col items-center justify-center font-sans antialiased relative overflow-hidden transition-colors duration-500 p-4">
        {/* Atmosphere background glows */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 select-none">
          <div className="absolute -top-1/4 -left-1/4 w-1/2 h-1/2 bg-orange-950/15 rounded-full blur-[130px] opacity-75"></div>
          <div className="absolute -bottom-1/4 -right-1/4 w-1/2 h-1/2 bg-emerald-950/15 rounded-full blur-[130px] opacity-75"></div>
        </div>

        <div className="relative z-10 w-full max-w-md bg-slate-900 border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-650 rounded-2xl flex items-center justify-center shadow-lg shadow-orange-500/20 text-white font-extrabold text-sm mx-auto select-none">
              SB
            </div>
            <h1 className="text-lg sm:text-xl font-display font-extrabold tracking-wider bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent uppercase pt-1">
              SABOR & BRASA
            </h1>
            <p className="text-xs text-slate-400">Terminal POS - Control de Acceso de Operadores</p>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs">
            <div className="space-y-1.5">
              <label className="font-semibold text-slate-400">Selecciona tu Rol/Usuario:</label>
              <select
                required
                value={loginStaffId}
                onChange={(e) => setLoginStaffId(e.target.value)}
                className="w-full p-3 bg-slate-950 border border-white/10 text-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-orange-500 font-medium font-sans cursor-pointer text-xs"
              >
                <option value="" className="bg-slate-950">-- Selecciona tu Cuenta --</option>
                {staff.map((st) => (
                  <option key={st.id} value={st.id} className="bg-slate-950 text-slate-200">
                    {st.role === 'admin' ? '⚙️' : '🤵'} {st.name} ({st.role === 'mesero' ? 'Mesero' : st.role})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold text-slate-400">Clave de Acceso (Password/PIN):</label>
              <input
                type="password"
                required
                placeholder="Ingresa tu clave de acceso"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full p-3 bg-slate-950 border border-white/10 text-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-orange-500 font-mono text-center text-sm tracking-widest placeholder:tracking-normal placeholder:text-xs"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-orange-500 to-red-650 text-white rounded-xl font-extrabold text-xs tracking-wider uppercase shadow-xl hover:from-orange-600 hover:to-red-700 transition cursor-pointer flex items-center justify-center gap-2"
            >
              <Unlock className="w-4 h-4" />
              Ingresar al Sistema
            </button>
          </form>

          {/* Assistant Info Help Card with Interactive click-to-login presets */}
          <div className="p-4 bg-white/5 border border-white/5 rounded-2xl space-y-2.5 text-[11px] leading-relaxed">
            <p className="font-bold text-orange-400 uppercase tracking-wider flex items-center justify-between">
              <span>Demostración de Cuentas:</span>
              <span className="text-[9px] text-slate-500 lowercase">(Haz clic para simular ingreso inmediato)</span>
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1">
              {staff.map((st) => {
                let roleEmoji = '🤵';
                let roleName = 'Mesero';
                if (st.role === 'admin') { roleEmoji = '⚙️'; roleName = 'Admin'; }
                else if (st.role === 'chef') { roleEmoji = '🍳'; roleName = 'Chef/Cocina'; }
                else if (st.role === 'cajero') { roleEmoji = '💵'; roleName = 'Cajero'; }

                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      setCurrentUser(st);
                      triggerNotification(`¡Acceso instantáneo concedido como ${st.name}!`, 'success');
                    }}
                    className="p-2 bg-white/5 border border-white/5 hover:border-orange-500/30 hover:bg-orange-500/10 rounded-xl flex items-center justify-between transition text-left text-[11px] cursor-pointer"
                  >
                    <div className="flex items-center gap-2 overflow-hidden mr-1">
                      <span className="text-sm shrink-0">{roleEmoji}</span>
                      <div className="min-w-0">
                        <strong className="text-slate-100 block font-sans truncate">{st.name}</strong>
                        <span className="text-[9px] text-slate-400 font-mono capitalize block truncate">Rol: {roleName}</span>
                      </div>
                    </div>
                    <span className="font-mono text-orange-300 font-bold bg-white/10 px-1.5 py-0.5 rounded text-[10px] shrink-0">
                      {st.password || '1234'}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="text-[10px] text-slate-500 italic border-t border-white/5 pt-2">
              Tip: Los meseros solo ven la sección de Salon/Mesas y Registros de Ventas/Cobro. Los administradores controlan todo. Puedes cambiar de contraseña o crear más meseros en la pestaña "Personal".
            </p>
          </div>
        </div>

        {/* TOAST SYSTEM ALERTS */}
        <div className="fixed bottom-5 right-5 z-55 flex flex-col gap-2 max-w-sm w-full select-none">
          <AnimatePresence>
            {notifications.map(n => (
              <motion.div
                key={n.id}
                initial={{ opacity: 0, x: 20, scale: 0.95 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 40, scale: 0.92 }}
                transition={{ type: 'spring', damping: 20, stiffness: 220 }}
                className={`p-3.5 rounded-xl border flex items-start gap-2.5 shadow-md backdrop-blur-lg ${
                  n.type === 'success' 
                    ? 'bg-emerald-950/90 border-emerald-800 text-emerald-100 shadow-emerald-950/40' 
                    : 'bg-rose-950/90 border-rose-800 text-rose-100 shadow-rose-950/40'
                }`}
              >
                {n.type === 'success' ? (
                  <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                )}
                <div className="space-y-0.5">
                  <p className="font-semibold text-xs leading-none">Sistema Eventos POS</p>
                  <p className="text-[11px] font-medium text-slate-300 leading-snug">{n.message}</p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#08080a] text-slate-200 flex flex-col font-sans antialiased relative overflow-hidden transition-colors duration-500">
      
      {/* Background Atmosphere Glows */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 select-none">
        <div className="absolute -top-1/4 -left-1/4 w-1/2 h-1/2 bg-orange-950/10 rounded-full blur-[130px] opacity-75"></div>
        <div className="absolute -bottom-1/4 -right-1/4 w-1/2 h-1/2 bg-emerald-950/10 rounded-full blur-[130px] opacity-75"></div>
        <div className="absolute top-1/3 left-1/3 w-1/3 h-1/3 bg-indigo-950/10 rounded-full blur-[150px] opacity-50"></div>
      </div>

      {/* 1. TOP PREMIUM BAR */}
      <header className="bg-slate-950/45 backdrop-blur-xl border-b border-white/5 sticky top-0 z-40 select-none relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/20 text-white font-bold text-xs shrink-0">
              SB
            </div>
            <div className="min-w-0">
              <span className="text-xs sm:text-sm font-display font-extrabold tracking-wider bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent uppercase truncate block">Sabor & Brasa</span>
              <span className="hidden sm:inline-block text-[10px] ml-2 text-slate-500 border-l border-white/10 pl-2">Gourmet Bistro POS</span>
            </div>
          </div>
          
          {/* Active Operator Tag */}
          {currentUser && (
            <div className="flex items-center gap-1.5 sm:gap-2 border-r border-white/10 pr-2 sm:pr-4 min-w-0">
              <span className="text-slate-200 font-bold text-[11px] sm:text-xs bg-white/5 border border-white/5 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-xl flex items-center gap-1 sm:gap-1.5 shadow-sm min-w-0">
                <span className="w-1.5 h-1.5 rounded-full bg-orange-400 shrink-0"></span>
                <span className="hidden md:inline font-sans font-medium text-slate-400">Operador:</span>
                <strong className="text-orange-300 font-bold max-w-[50px] xs:max-w-[70px] sm:max-w-none truncate">{currentUser.name}</strong>
                <span className="hidden sm:inline-block text-[9px] bg-white/10 text-slate-300 px-1.5 py-0.5 rounded-md font-sans uppercase font-extrabold tracking-wide shrink-0">
                  {currentUser.role === 'mesero' ? 'Mesero' : currentUser.role}
                </span>
              </span>
              <button
                onClick={() => {
                  setCurrentUser(null);
                  triggerNotification('Terminal bloqueada. Por favor introduce tu PIN.', 'warning');
                }}
                className="text-[10px] sm:text-[11px] text-rose-450 hover:text-white bg-rose-500/10 hover:bg-rose-600/50 border border-rose-500/20 rounded-xl px-1.5 py-0.5 sm:px-2.5 sm:py-1 font-extrabold transition cursor-pointer select-none flex items-center gap-1 shrink-0"
                title="Bloquear"
              >
                <Lock className="w-3 h-3" />
                <span className="hidden xs:inline">Bloquear</span>
              </button>
            </div>
          )}

          {/* Running Clock and Active alerts Indicator */}
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <div className="hidden md:flex items-center gap-1.5 text-xs text-slate-400 font-mono">
              <Clock className="w-3.5 h-3.5 text-orange-500" />
              <span>{currentTime || '17:54'}</span>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="text-slate-400 font-medium font-mono text-[10px] sm:text-[11px] bg-white/5 border border-white/5 px-2 py-0.5 rounded-md">Port 3000</span>
            </div>
          </div>
        </div>
      </header>

      {/* 2. SUB-NAVIGATION TOOLBAR TAB SELECTOR (Hidden on mobile, layout is at bottom) */}
      <nav className="hidden md:block bg-slate-950/20 backdrop-blur-md border-b border-white/5 sticky top-12 z-30 select-none relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-start gap-1.5 overflow-x-auto py-2.5 scrollbar-none font-semibold text-xs">
          {[
            { tag: 'dashboard', label: 'Dashboard Analítico', icon: TrendingUp },
            { tag: 'mesas', label: 'Salón y Comandas', icon: UtensilsCrossed },
            { tag: 'inventario', label: 'Almacén de Insumos', icon: Package },
            { tag: 'personal', label: 'Plantilla Horarios', icon: Users },
            { tag: 'clientes', label: 'Cierre Caja y CRM', icon: UserCheck }
          ].filter(tab => {
            if (currentUser && currentUser.role === 'mesero') {
              return tab.tag === 'mesas';
            }
            return true;
          }).map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.tag;
            return (
              <button
                key={tab.tag}
                onClick={() => setActiveTab(tab.tag)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl transition duration-150 focus:outline-none shrink-0 ${
                  isSelected 
                    ? 'bg-gradient-to-br from-orange-500 to-red-650 text-white font-extrabold shadow-lg shadow-orange-500/15 border border-orange-400/10' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </nav>

      {/* 3. MAIN WORKSPACE */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 relative z-10 pb-24 md:pb-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
          >
            {activeTab === 'dashboard' && (
              <DashboardView 
                sales={sales} 
                inventory={inventory} 
                staff={staff} 
                orders={orders} 
                onNavigate={setActiveTab}
              />
            )}
            {activeTab === 'mesas' && (
              <TablesView
                tables={tables}
                orders={orders}
                products={products}
                staff={staff}
                clients={clients}
                currentUser={currentUser}
                onUpdateTables={setTables}
                onUpdateOrders={setOrders}
                onUpdateClients={setClients}
                onAddSale={handleAddSaleRecord}
                onSubtractInventory={handleSubtractInventoryOnSale}
                onShowNotification={triggerNotification}
              />
            )}
            {activeTab === 'inventario' && (
              <InventoryView
                inventory={inventory}
                products={products}
                onUpdateInventory={setInventory}
                onUpdateProducts={setProducts}
                onShowNotification={triggerNotification}
              />
            )}
            {activeTab === 'personal' && (
              <StaffView
                staff={staff}
                shifts={shifts}
                onUpdateStaff={setStaff}
                onUpdateShifts={setShifts}
                onShowNotification={triggerNotification}
              />
            )}
            {activeTab === 'clientes' && (
              <ClientsView
                clients={clients}
                sales={sales}
                onUpdateClients={setClients}
                onShowNotification={triggerNotification}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* FOOTER STATUS DETAILS */}
      <footer className="bg-slate-950/15 border-t border-white/5 py-4 pb-24 md:pb-4 select-none relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] font-medium text-slate-500">
          <p>© 2026 Sabor & Brasa. Sistema Universitario de Gestión y Control POS.</p>
          <div className="flex items-center gap-3">
            <span>Base de datos: <strong className="text-slate-400 font-mono">localStorage Sincronizado</strong></span>
            <span className="hidden sm:inline">•</span>
            <span>Versión compilada: <strong className="text-slate-400 font-mono">v1.3 (Mobile Fluid)</strong></span>
          </div>
        </div>
      </footer>

      {/* 4. MOBILE BOTTOM FIXED TAB BAR (Thumb-friendly & beautifully animated) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#0c0c0f]/95 backdrop-blur-xl border-t border-white/10 px-1 py-1.5 flex justify-around items-center select-none shadow-[0_-8px_24px_rgba(0,0,0,0.6)]">
        {[
          { tag: 'dashboard', label: 'Dashboard', icon: TrendingUp },
          { tag: 'mesas', label: 'Comandas', icon: UtensilsCrossed },
          { tag: 'inventario', label: 'Almacén', icon: Package },
          { tag: 'personal', label: 'Personal', icon: Users },
          { tag: 'clientes', label: 'Cierre', icon: UserCheck }
        ].filter(tab => {
          if (currentUser && currentUser.role === 'mesero') {
            return tab.tag === 'mesas';
          }
          return true;
        }).map((tab) => {
          const Icon = tab.icon;
          const isSelected = activeTab === tab.tag;
          return (
            <button
              key={tab.tag}
              onClick={() => setActiveTab(tab.tag)}
              className={`flex-1 flex flex-col items-center justify-center py-1 rounded-xl transition-all relative ${
                isSelected 
                  ? 'text-orange-400 font-bold scale-102' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className={`w-5 h-5 ${isSelected ? 'stroke-[2.2px] text-orange-400' : 'stroke-[1.6px]'}`} />
              <span className="text-[9px] mt-1 font-semibold tracking-wide truncate max-w-[55px] text-center">{tab.label}</span>
              {isSelected && (
                <motion.span 
                  layoutId="activeIndicator"
                  className="absolute -bottom-1.5 w-6 h-0.5 bg-gradient-to-r from-orange-500 to-red-500 rounded-full"
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* TOAST SYSTEM ALERTS (Shifted up on mobile to avoid covering by bottom tab-bar) */}
      <div className="fixed bottom-20 md:bottom-5 right-5 left-5 md:left-auto z-55 flex flex-col gap-2 max-w-sm select-none">
        <AnimatePresence>
          {notifications.map(n => (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, y: 15, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 15, scale: 0.92 }}
              transition={{ type: 'spring', damping: 20, stiffness: 220 }}
              className={`p-3.5 rounded-xl border flex items-start gap-2.5 shadow-lg backdrop-blur-lg ${
                n.type === 'success' 
                  ? 'bg-emerald-950/90 border-emerald-800 text-emerald-100 shadow-emerald-950/40' 
                  : 'bg-rose-950/90 border-rose-800 text-rose-100 shadow-rose-950/40'
              }`}
            >
              {n.type === 'success' ? (
                <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              )}
              <div className="space-y-0.5">
                <p className="font-semibold text-xs leading-none">Sistema Eventos POS</p>
                <p className="text-[11px] font-medium text-slate-300 leading-snug">{n.message}</p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

    </div>
  );
}
