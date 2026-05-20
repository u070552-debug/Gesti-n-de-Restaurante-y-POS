/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  TrendingUp, 
  DollarSign, 
  ShoppingBag, 
  Users, 
  AlertTriangle, 
  ClipboardList, 
  CreditCard, 
  Coins, 
  ArrowUpRight 
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { Sale, InventoryItem, Staff, Order } from '../types';

interface DashboardViewProps {
  sales: Sale[];
  inventory: InventoryItem[];
  staff: Staff[];
  orders: Order[];
  onNavigate: (tab: string) => void;
}

export default function DashboardView({ sales, inventory, staff, orders, onNavigate }: DashboardViewProps) {
  // 1. Calculate stats
  const totalRevenue = sales.reduce((acc, sale) => acc + sale.total, 0);
  const totalProfit = sales.reduce((acc, sale) => acc + sale.profit, 0);
  const lowStockItems = inventory.filter(item => item.qty <= item.minQty);
  const activeStaffCount = staff.filter(s => s.active).length;
  
  // Today's Date Calculation for visual filters
  const todayStr = new Date().toISOString().split('T')[0];
  const todaySales = sales.filter(sale => sale.date.startsWith(todayStr));
  const todayRevenue = todaySales.reduce((acc, sale) => acc + sale.total, 0);
  const todayTicketsCount = todaySales.length + orders.filter(o => o.status !== 'completed' && o.status !== 'canceled').length;

  // 2. Prepare chart data (Last 7 Days)
  // Format dates elegantly
  const getDayName = (dateStr: string) => {
    const days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    const d = new Date(dateStr);
    return days[d.getDay() || 0];
  };

  // Group sales by day
  const dailyDataMap: { [key: string]: { date: string, ventas: number, ganancia: number } } = {};
  
  // Pre-populate last 7 days
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    dailyDataMap[dateStr] = {
      date: getDayName(dateStr) + ' ' + d.getDate(),
      ventas: 0,
      ganancia: 0,
    };
  }

  sales.forEach(sale => {
    const dateStr = sale.date.split('T')[0];
    if (dailyDataMap[dateStr]) {
      dailyDataMap[dateStr].ventas += sale.total;
      dailyDataMap[dateStr].ganancia += sale.profit;
    }
  });

  const chartData = Object.keys(dailyDataMap).sort().map(key => dailyDataMap[key]);

  // 3. Payment Method breakdown
  const paymentMethods = sales.reduce((acc, sale) => {
    acc[sale.paymentMethod] = (acc[sale.paymentMethod] || 0) + sale.total;
    return acc;
  }, {} as { [key: string]: number });

  const paymentData = [
    { name: 'Efectivo', value: paymentMethods['efectivo'] || 0, color: '#10b981' },
    { name: 'Tarjeta', value: paymentMethods['tarjeta'] || 0, color: '#3b82f6' },
    { name: 'Transferencia', value: paymentMethods['transferencia'] || 0, color: '#8b5cf6' }
  ];

  const totalPaymentSum = paymentData.reduce((acc, item) => acc + item.value, 0) || 1;

  return (
    <div className="space-y-6">
      {/* Upper Welcome Header */}
      <div className="bg-white/3 backdrop-blur-xl rounded-3xl p-6 border border-white/5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-100 tracking-tight">Panel de Control: Sabor & Brasa</h1>
          <p className="text-xs text-slate-400">Gestión integrada en tiempo real de ventas, inventario, mesas y personal con tecnología POS inmersiva.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => onNavigate('mesas')}
            className="px-4 py-2 bg-gradient-to-br from-orange-500 to-red-650 hover:from-orange-600 hover:to-red-700 text-white rounded-xl text-xs font-semibold tracking-wider uppercase transition-all duration-150 flex items-center gap-1.5 focus:outline-none shadow-lg shadow-orange-500/15 border border-white/10 cursor-pointer"
            id="btn-goto-tables"
          >
            <ClipboardList className="w-4 h-4" />
            Nueva Comanda
          </button>
        </div>
      </div>

      {/* KPI Overviews */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Ventas Hoy */}
        <div className="bg-white/3 backdrop-blur-md rounded-2xl p-5 border border-white/5 shadow-lg flex items-center justify-between">
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Ventas de Hoy</span>
            <div className="text-2xl font-bold text-white font-display">${todayRevenue.toLocaleString()}</div>
            <p className="text-[11px] text-slate-400 font-medium">Acumulado del día en caja</p>
          </div>
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        {/* KPI 2: Pedidos Activos */}
        <div className="bg-white/3 backdrop-blur-md rounded-2xl p-5 border border-white/5 shadow-lg flex items-center justify-between">
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Servicios Activos</span>
            <div className="text-2xl font-bold text-white font-display">{orders.filter(o => o.status !== 'completed' && o.status !== 'canceled').length} Mesas</div>
            <p className="text-[11px] text-slate-400 font-medium">Comandas en cocina / salón</p>
          </div>
          <div className="p-3 bg-amber-500/10 text-amber-400 rounded-xl border border-amber-500/20">
            <ShoppingBag className="w-6 h-6" />
          </div>
        </div>

        {/* KPI 3: Alertas Inventario */}
        <div 
          onClick={() => onNavigate('inventario')}
          className="bg-white/3 backdrop-blur-md rounded-2xl p-5 border border-white/5 shadow-lg flex items-center justify-between cursor-pointer hover:border-red-500/30 transition-all duration-150"
        >
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Insumos Críticos</span>
            <div className="text-2xl font-bold font-display text-white">
              {lowStockItems.length > 0 ? (
                <span className="text-rose-400 font-semibold">{lowStockItems.length} Alertas</span>
              ) : (
                <span className="text-emerald-400 font-semibold">Cero</span>
              )}
            </div>
            <p className="text-[11px] text-slate-400 font-medium">Ingredientes con stock bajo</p>
          </div>
          <div className={`p-3 rounded-xl border ${lowStockItems.length > 0 ? 'bg-rose-500/15 border-rose-500/30 text-rose-400 animate-pulse' : 'bg-white/5 border-white/5 text-slate-500'}`}>
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>

        {/* KPI 4: Personal de Turno */}
        <div 
          onClick={() => onNavigate('personal')}
          className="bg-white/3 backdrop-blur-md rounded-2xl p-5 border border-white/5 shadow-lg flex items-center justify-between cursor-pointer hover:border-blue-500/30 transition-all duration-150"
        >
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Staff en Turno</span>
            <div className="text-2xl font-bold text-white font-display">{activeStaffCount} de {staff.length}</div>
            <p className="text-[11px] text-slate-400 font-medium font-mono">Personal activo en salón</p>
          </div>
          <div className="p-3 bg-blue-500/10 text-blue-400 rounded-xl border border-blue-500/20 w-12 h-12 flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Graph & Sidebar Widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Sales Chart (Recharts) */}
        <div className="bg-white/3 backdrop-blur-md rounded-3xl p-6 border border-white/5 shadow-lg lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-display font-bold text-white">Desempeño de Ventas Semanal</h2>
              <p className="text-xs text-slate-400">Monitoreo de ingresos y margen neto estimado de insumos</p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1 text-slate-300 font-medium"><span className="w-2.5 h-2.5 rounded-full bg-orange-500 inline-block"></span> Ventas</span>
              <span className="flex items-center gap-1 text-slate-300 font-medium"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span> Ganancia</span>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0.005}/>
                  </linearGradient>
                  <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.005}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255, 255, 255, 0.03)" />
                <XAxis dataKey="date" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', fontSize: '11px', color: '#e2e8f0', backdropFilter: 'blur(8px)' }} 
                  itemStyle={{ color: '#fff' }}
                  formatter={(value: number) => [`$${value.toLocaleString()}`, '']}
                />
                <Area type="monotone" dataKey="ventas" name="Ventas" stroke="#f97316" strokeWidth={2.5} fillOpacity={1} fill="url(#colorSales)" />
                <Area type="monotone" dataKey="ganancia" name="Ganancia" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorProfit)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Payment Methods Breakdown */}
        <div className="bg-white/3 backdrop-blur-md rounded-3xl p-6 border border-white/5 shadow-lg space-y-4">
          <div>
            <h2 className="text-lg font-display font-bold text-white">Métodos de Cobro</h2>
            <p className="text-xs text-slate-400">Distribución de facturación histórica</p>
          </div>

          <div className="h-44 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={paymentData} layout="vertical" margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(255, 255, 255, 0.03)" />
                <XAxis type="number" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip 
                  formatter={(value: number) => [`$${value.toLocaleString()}`, '']}
                  contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', fontSize: '11px', color: '#fff', backdropFilter: 'blur(8px)' }}
                />
                <Bar dataKey="value" strokeWidth={0} radius={[0, 8, 8, 0]}>
                  {paymentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2 pt-2 border-t border-white/5">
            {paymentData.map((item, idx) => {
              const pet = Math.round((item.value / totalPaymentSum) * 100) || 0;
              return (
                <div key={idx} className="flex items-center justify-between text-xs text-slate-300">
                  <div className="flex items-center gap-1.5 font-medium">
                    <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: item.color }}></span>
                    {item.name}
                  </div>
                  <div>
                    <span className="font-semibold text-white">${item.value.toLocaleString()}</span>
                    <span className="text-slate-500 ml-2 font-mono text-[10px] bg-white/5 px-1 py-0.5 rounded">{pet}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Critical Actions Grid (Low Stock Alerts & Recent Sales) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Low Stock Ingredient List */}
        <div className="bg-white/3 backdrop-blur-md rounded-3xl p-6 border border-white/5 shadow-lg space-y-4 col-span-1">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-md font-display font-bold text-rose-400 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-rose-500" />
                Alertas de Almacén
              </h3>
              <p className="text-xs text-slate-400">Insumos por debajo del stock de seguridad</p>
            </div>
            <button 
              onClick={() => onNavigate('inventario')}
              className="text-xs font-semibold text-orange-400 hover:text-orange-300 hover:underline flex items-center gap-0.5 cursor-pointer"
            >
              Ver todo <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>

          <div className="divide-y divide-white/5 max-h-64 overflow-y-auto pr-1">
            {lowStockItems.length > 0 ? (
              lowStockItems.map((item) => (
                <div key={item.id} className="py-2.5 flex items-center justify-between first:pt-0 last:pb-0">
                  <div className="space-y-0.5">
                    <p className="text-sm font-medium text-slate-200">{item.name}</p>
                    <span className="px-1.5 py-0.5 bg-white/5 border border-white/5 text-slate-400 rounded text-[10px] font-medium font-mono">{item.category}</span>
                  </div>
                  <div className="text-right space-y-0.5">
                    <p className="text-sm font-semibold text-rose-400 font-mono">
                      {item.qty} {item.unit}
                    </p>
                    <p className="text-[10px] text-slate-500">Mínimo: {item.minQty} {item.unit}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-8 text-center text-slate-400 space-y-1">
                <p className="text-sm font-medium text-slate-200">Todo en orden ✅</p>
                <p className="text-xs text-slate-500">No hay alertas de stock bajo actualmente.</p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Settlements Log */}
        <div className="bg-white/3 backdrop-blur-md rounded-3xl p-6 border border-white/5 shadow-lg space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-md font-display font-bold text-slate-200">Recibos y Ventas Recientes</h3>
              <p className="text-xs text-slate-400">Historial monetario de cobros completados</p>
            </div>
            <button 
              onClick={() => onNavigate('clientes')}
              className="text-xs font-semibold text-orange-400 hover:text-orange-300 hover:underline flex items-center gap-0.5 cursor-pointer"
            >
              Ver reporte <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-[11px] font-semibold text-slate-500 uppercase tracking-wider pb-2">
                  <th className="py-2">Orden / Fecha</th>
                  <th className="py-2">Cliente</th>
                  <th className="py-2 text-center">Método</th>
                  <th className="py-2 text-right">Items</th>
                  <th className="py-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {sales.slice(0, 5).map((sale) => (
                  <tr key={sale.id} className="text-xs text-slate-300 hover:bg-white/2 transition">
                    <td className="py-2.5">
                      <div className="font-semibold text-white uppercase text-[11px] font-mono">{sale.id}</div>
                      <div className="text-[10px] text-slate-500">
                        {new Date(sale.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </td>
                    <td className="py-2.5 font-medium text-slate-200">{sale.clientName}</td>
                    <td className="py-2.5 text-center">
                      <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold capitalize border ${
                        sale.paymentMethod === 'efectivo' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' :
                        sale.paymentMethod === 'tarjeta' ? 'bg-blue-500/10 border-blue-500/20 text-blue-400' :
                        'bg-purple-500/10 border-purple-500/20 text-purple-400'
                      }`}>
                        {sale.paymentMethod}
                      </span>
                    </td>
                    <td className="py-2.5 text-right font-mono">{sale.itemsCount}</td>
                    <td className="py-2.5 text-right font-bold text-slate-100 font-mono">${sale.total.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
