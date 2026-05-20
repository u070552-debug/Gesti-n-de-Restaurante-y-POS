/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Users, 
  Plus, 
  Search, 
  Award, 
  ShoppingBag, 
  DollarSign, 
  Calendar, 
  UserCheck, 
  Coins, 
  CreditCard, 
  BookOpen, 
  TrendingUp,
  Tag
} from 'lucide-react';
import { Client, Sale } from '../types';

interface ClientsViewProps {
  clients: Client[];
  sales: Sale[];
  onUpdateClients: (clients: Client[]) => void;
  onShowNotification: (msg: string, type: 'success' | 'warning') => void;
}

export default function ClientsView({
  clients,
  sales,
  onUpdateClients,
  onShowNotification
}: ClientsViewProps) {
  const [activeTab, setActiveTab] = useState<'crm' | 'sales'>('crm');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal for new client
  const [isAddingClient, setIsAddingClient] = useState(false);
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientEmail, setClientEmail] = useState('');

  // Settle client creation
  const handleRegisterClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim()) return;

    const newClient: Client = {
      id: `cl-${Date.now()}`,
      name: clientName.trim(),
      phone: clientPhone || 'S/T',
      email: clientEmail || 'S/C',
      points: 20, // 20 reward points welcome bonus
      visits: 1,
      totalSpent: 0
    };

    onUpdateClients([...clients, newClient]);
    setIsAddingClient(false);

    // reset fields
    setClientName('');
    setClientPhone('');
    setClientEmail('');

    onShowNotification(`¡Bienvenido! Cliente "${newClient.name}" inscrito. Bono de 20 pts activo.`, 'success');
  };

  // Calculation helpers
  const averageTicket = sales.length > 0 
    ? Math.round(sales.reduce((acc, s) => acc + s.total, 0) / sales.length)
    : 0;
  
  const mostLoyalClient = clients.length > 0 
    ? [...clients].sort((a, b) => b.points - a.points)[0]
    : null;

  // Filter CRM lists
  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.phone.includes(searchQuery) ||
    c.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Filter sales
  const filteredSales = sales.filter(s => 
    s.id.toLowerCase().includes(searchQuery.toLowerCase()) || 
    s.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.waiterName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.paymentMethod.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* 3 Overview banners */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* KPI 1 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Ticket Promedio</span>
            <div className="text-xl font-extrabold text-slate-800 font-display">${averageTicket} MXN</div>
            <p className="text-[10px] text-slate-500">Monto gastado promedio por comensal</p>
          </div>
          <div className="p-2.5 bg-emerald-50 rounded-xl text-emerald-600">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        {/* KPI 2 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Clientes Monedero Club</span>
            <div className="text-xl font-extrabold text-slate-800 font-display">{clients.length} Miembros</div>
            <p className="text-[10px] text-slate-500">Suscritos en la base de datos CRM</p>
          </div>
          <div className="p-2.5 bg-indigo-50 rounded-xl text-indigo-600">
            <UserCheck className="w-5 h-5" />
          </div>
        </div>

        {/* KPI 3 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Embajador Destacado ⭐</span>
            <div className="text-sm font-bold text-slate-800 truncate max-w-[150px]">
              {mostLoyalClient ? mostLoyalClient.name : 'Nadie aún'}
            </div>
            <p className="text-[10px] text-slate-500 font-medium select-none">
              Acumula: <strong className="text-indigo-600 font-bold font-mono">{mostLoyalClient ? mostLoyalClient.points : 0} pts</strong> Club
            </p>
          </div>
          <div className="p-2.5 bg-amber-50 rounded-xl text-amber-600">
            <Award className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Selector and filters toolbar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-100 shadow-xs text-xs font-semibold">
        
        {/* Toggle tabs */}
        <div className="flex bg-slate-100 rounded-xl p-1 gap-1 shrink-0 font-semibold text-xs">
          <button
            onClick={() => { setActiveTab('crm'); setSearchQuery(''); }}
            className={`px-4 py-1.5 rounded-lg transition ${
              activeTab === 'crm' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Cartera Clientes CRM ({clients.length})
          </button>
          <button
            onClick={() => { setActiveTab('sales'); setSearchQuery(''); }}
            className={`px-4 py-1.5 rounded-lg transition ${
              activeTab === 'sales' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Historial de Ventas Estricto ({sales.length})
          </button>
        </div>

        {/* Search */}
        <div className="relative flex-grow">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder={activeTab === 'crm' ? 'Buscar cliente por nombre, email o cel...' : 'Buscar factura, comensal o mesero...'}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-1 focus:ring-slate-300"
          />
        </div>

        {activeTab === 'crm' && (
          <button
            onClick={() => setIsAddingClient(true)}
            className="bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 shrink-0 focus:outline-none"
          >
            <Plus className="w-4 h-4" />
            Nuevo Socio Frecuente
          </button>
        )}
      </div>

      {/* CRM SUB-VIEW LIST */}
      {activeTab === 'crm' && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  <th className="p-4">Socio Club</th>
                  <th className="p-4">Contacto</th>
                  <th className="p-4 text-center">Visitas</th>
                  <th className="p-4 text-right">Monto Consumo</th>
                  <th className="p-4 text-right">Puntos Acumulados</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredClients.map(client => (
                  <tr key={client.id} className="hover:bg-slate-50/50 transition">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 font-bold border border-slate-200 flex items-center justify-center uppercase">
                          {client.name.slice(0, 2)}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800 text-sm leading-none">{client.name}</p>
                          <span className="text-[10px] text-slate-400 font-mono">CRM ID: {client.id}</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-slate-600 space-y-0.5">
                      <p>{client.phone}</p>
                      <p className="text-[10px] text-slate-400">{client.email}</p>
                    </td>
                    <td className="p-4 text-center font-bold text-slate-700 font-mono">{client.visits}</td>
                    <td className="p-4 text-right font-bold text-slate-800 font-mono">${client.totalSpent.toLocaleString()}</td>
                    <td className="p-4 text-right">
                      <div className="inline-flex items-center gap-1 bg-amber-50 rounded-full px-2.5 py-0.5 border border-amber-200">
                        <Award className="w-3.5 h-3.5 text-amber-500" />
                        <span className="text-amber-800 font-bold font-mono">{client.points} pts</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SALES HISTORY LIST */}
      {activeTab === 'sales' && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  <th className="p-4">ID Factura / Fecha</th>
                  <th className="p-4">Socio Comensal</th>
                  <th className="p-4">Mesero Atendió</th>
                  <th className="p-4 text-center">Forma Pago</th>
                  <th className="p-4 text-right">Margen Neto Utilidad</th>
                  <th className="p-4 text-right">Total Neto</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredSales.map(sale => (
                  <tr key={sale.id} className="hover:bg-slate-50/50 transition">
                    <td className="p-4">
                      <div>
                        <span className="font-mono font-bold text-slate-900 uppercase">{sale.id}</span>
                        <p className="text-[10px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(sale.date).toLocaleString()}
                        </p>
                      </div>
                    </td>
                    <td className="p-4 text-slate-800 font-semibold">{sale.clientName}</td>
                    <td className="p-4 text-slate-500 font-medium">{sale.waiterName}</td>
                    <td className="p-4 text-center">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-extrabold capitalize ${
                        sale.paymentMethod === 'efectivo' ? 'bg-emerald-100 text-emerald-800' :
                        sale.paymentMethod === 'tarjeta' ? 'bg-blue-100 text-blue-800' :
                        'bg-purple-100 text-purple-800'
                      }`}>
                        {sale.paymentMethod === 'efectivo' ? <BookOpen className="w-3 h-3 inline" /> : null}
                        {sale.paymentMethod}
                      </span>
                    </td>
                    <td className="p-4 text-right font-mono text-emerald-600 font-bold">
                      +${sale.profit.toLocaleString()} mxn
                    </td>
                    <td className="p-4 text-right text-slate-900 font-extrabold text-sm font-mono">${sale.total.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* REGISTER NEW FREQUENT CLIENT MODAL */}
      {isAddingClient && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50 animate-fade-in backdrop-blur-xs">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 border border-slate-100 shadow-xl space-y-4">
            
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="text-md font-display font-extrabold text-slate-800">Inscribir Socio Monedero</h3>
              <button onClick={() => setIsAddingClient(false)} className="text-slate-400 hover:text-slate-600 text-xs font-semibold">Cerrar</button>
            </div>

            <form onSubmit={handleRegisterClient} className="space-y-4 text-xs">
              
              <div className="space-y-1">
                <label className="font-semibold text-slate-600">Nombre Completo:</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Sofía Benavídez..."
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-600">Teléfono Whatsapp:</label>
                <input
                  type="tel"
                  placeholder="+52 555-987-654"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-600">Correo Electrónico:</label>
                <input
                  type="email"
                  placeholder="sofia.b@gmail.com"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                />
              </div>

              {/* welcome gift alert */}
              <div className="p-2.5 bg-slate-50 rounded-xl space-y-0.5">
                <p className="font-bold text-indigo-700">🎁 Regalo de Bienvenida</p>
                <p className="text-slate-500 text-[10px]">Al registrarse hoy, el socio recibe 20 puntos base para canjear en futuras cortesías.</p>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold transition mt-4"
              >
                Inscribir y Sellar Fidelidad Club
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
