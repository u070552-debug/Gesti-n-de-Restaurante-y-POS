/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Users, 
  Plus, 
  Phone, 
  Mail, 
  Calendar, 
  CheckCircle, 
  XCircle, 
  ChefHat, 
  Clock, 
  Utensils, 
  ShieldAlert,
  Search,
  Check
} from 'lucide-react';
import { Staff, ShiftSchedule } from '../types';

interface StaffViewProps {
  staff: Staff[];
  shifts: ShiftSchedule[];
  onUpdateStaff: (staff: Staff[]) => void;
  onUpdateShifts: (shifts: ShiftSchedule[]) => void;
  onShowNotification: (msg: string, type: 'success' | 'warning') => void;
}

export default function StaffView({
  staff,
  shifts,
  onUpdateStaff,
  onUpdateShifts,
  onShowNotification
}: StaffViewProps) {
  const [roleFilter, setRoleFilter] = useState<'Todos' | 'chef' | 'mesero' | 'cajero' | 'admin'>('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddingStaff, setIsAddingStaff] = useState(false);
  const [isAddingShift, setIsAddingShift] = useState(false);

  // Form State: New Staff
  const [staffName, setStaffName] = useState('');
  const [staffRole, setStaffRole] = useState<'chef' | 'mesero' | 'cajero' | 'admin'>('mesero');
  const [staffPhone, setStaffPhone] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPassword, setStaffPassword] = useState('');
  const [staffDays, setStaffDays] = useState('Lun - Vie');
  const [staffHours, setStaffHours] = useState('08:00 - 16:00');

  // Form State: New Shift Schedule
  const [shiftStaffId, setShiftStaffId] = useState('');
  const [shiftDay, setShiftDay] = useState('Lunes');
  const [shiftStart, setShiftStart] = useState('08:00');
  const [shiftEnd, setShiftEnd] = useState('16:00');

  const daysOfWeek = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

  // Helper to derive password from name
  const derivePasswordFromName = (val: string) => {
    return val.trim().split(' ')[0].toLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]/g, "");
  };

  const handleNameInputChange = (val: string) => {
    setStaffName(val);
    setStaffPassword(derivePasswordFromName(val));
  };

  // Submit Staff hire
  const handleHireStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffName.trim()) return;

    const finalPassword = staffPassword.trim() || derivePasswordFromName(staffName);

    const newStaff: Staff = {
      id: `st-${Date.now()}`,
      name: staffName.trim(),
      role: staffRole,
      active: true, // starts active by default
      phone: staffPhone || 'S/N',
      email: staffEmail || 'S/C',
      password: finalPassword || '1234',
      schedule: {
        days: staffDays,
        hours: staffHours
      }
    };

    onUpdateStaff([...staff, newStaff]);
    setIsAddingStaff(false);

    // reset fields
    setStaffName('');
    setStaffRole('mesero');
    setStaffPhone('');
    setStaffEmail('');
    setStaffPassword('');
    setStaffDays('Lun - Vie');
    setStaffHours('08:00 - 16:00');

    onShowNotification(`Personal "${newStaff.name}" contratado con éxito con clave de acceso`, 'success');
  };

  // Submit Shift Schedule
  const handleAddShift = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shiftStaffId) return;

    const staffMember = staff.find(s => s.id === shiftStaffId);
    if (!staffMember) return;

    const newShift: ShiftSchedule = {
      id: `sh-${Date.now()}`,
      staffId: staffMember.id,
      staffName: staffMember.name,
      staffRole: staffMember.role,
      dayOfWeek: shiftDay,
      startTime: shiftStart,
      endTime: shiftEnd
    };

    onUpdateShifts([...shifts, newShift]);
    setIsAddingShift(false);
    onShowNotification(`Horario asignado para ${staffMember.name} los ${shiftDay}`, 'success');
  };

  // Toggle active/inactive state
  const handleToggleDutyStatus = (staffId: string) => {
    const updated = staff.map(member => {
      if (member.id === staffId) {
        const nextState = !member.active;
        onShowNotification(
          nextState ? `Mesero/Chef "${member.name}" entró a turno live` : `Mesero/Chef "${member.name}" salió de turno`,
          'success'
        );
        return { ...member, active: nextState };
      }
      return member;
    });

    onUpdateStaff(updated);
  };

  // Remove a Shift Schedule
  const handleRemoveShift = (shiftId: string) => {
    if (confirm('¿Deseas desvincular este horario guardado de la agenda?')) {
      onUpdateShifts(shifts.filter(sh => sh.id !== shiftId));
      onShowNotification('Horario removido del semanal', 'warning');
    }
  };

  // Filter staff lists
  const filteredStaff = staff.filter(member => {
    const matchesRole = roleFilter === 'Todos' || member.role === roleFilter;
    const matchesSearch = member.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          member.role.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesRole && matchesSearch;
  });

  return (
    <div className="space-y-6">
      
      {/* Title & Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-white p-5 rounded-2xl border border-slate-100 shadow-xs">
        <div className="md:col-span-2">
          <h2 className="text-xl font-display font-bold text-slate-800 tracking-tight">Directorio del Personal y Horarios</h2>
          <p className="text-xs text-slate-500">Supervisa roles de chefs y meseros, activa su asistencia diaria o gestiona sus horas laborales.</p>
        </div>
        <div className="p-3 bg-indigo-50/50 rounded-xl text-center">
          <p className="text-[10px] text-slate-400 font-bold uppercase">Meseros en Turno</p>
          <p className="text-md font-bold text-indigo-700 font-mono">{staff.filter(s => s.role === 'mesero' && s.active).length} activos</p>
        </div>
        <div className="p-3 bg-emerald-50/50 text-center rounded-xl">
          <p className="text-[10px] text-slate-400 font-bold uppercase">Cocineros en Turno</p>
          <p className="text-md font-bold text-emerald-700 font-mono">{staff.filter(s => s.role === 'chef' && s.active).length} listos</p>
        </div>
      </div>

      {/* FILTER BUTTONS & FORM TRIGGER */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 text-xs font-semibold">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Buscar por nombre, correo, teléfono de empleado..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2.5 bg-white border border-slate-100 rounded-xl focus:outline-none focus:ring-1 focus:ring-slate-300"
          />
        </div>

        {/* Role Selectors */}
        <div className="flex gap-1 overflow-x-auto pb-1 max-w-full font-semibold">
          {[
            { tag: 'Todos', label: 'Todos' },
            { tag: 'chef', label: '👨‍🍳 Chefs' },
            { tag: 'mesero', label: '🤵 Meseros' },
            { tag: 'cajero', label: '💳 Cajeros' },
            { tag: 'admin', label: '⚙️ Admin' }
          ].map(role => (
            <button
              key={role.tag}
              onClick={() => setRoleFilter(role.tag as any)}
              className={`px-3 py-1.5 rounded-full shrink-0 transition ${
                roleFilter === role.tag ? 'bg-slate-900 text-white font-bold' : 'bg-white border border-slate-100 text-slate-500 hover:bg-slate-50'
              }`}
            >
              {role.label}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          {/* Add Shift button */}
          <button
            onClick={() => setIsAddingShift(true)}
            className="border border-slate-200 hover:border-slate-800 bg-white font-semibold py-2.5 px-3 rounded-xl flex items-center justify-center gap-1 text-slate-700 focus:outline-none"
          >
            <Calendar className="w-4 h-4 text-slate-500" />
            Agendar Guardia
          </button>

          {/* Add Staff button */}
          <button
            onClick={() => setIsAddingStaff(true)}
            className="bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 focus:outline-none"
          >
            <Plus className="w-4 h-4" />
            Contratar
          </button>
        </div>
      </div>

      {/* STAFF CARDS GRID & SHIFT PLANNER TIMELINE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left: Staff Directory Grid (8 cols) */}
        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filteredStaff.map((member) => (
            <div 
              key={member.id} 
              className={`bg-white rounded-2xl border p-5 transition duration-150 relative overflow-hidden flex flex-col justify-between ${
                member.active ? 'border-slate-100 shadow-xs' : 'border-slate-100 bg-slate-50/50 opacity-80'
              }`}
            >
              <div className="space-y-4">
                {/* Header layout */}
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase font-mono ${
                        member.role === 'chef' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                        member.role === 'mesero' ? 'bg-blue-50 text-blue-700 border border-blue-100' :
                        member.role === 'cajero' ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' :
                        'bg-purple-50 text-purple-700 border border-purple-100'
                      }`}>
                        {member.role === 'chef' ? 'Chef Cocina' :
                         member.role === 'mesero' ? 'Mesero Salón' :
                         member.role === 'cajero' ? 'Caja / POS' :
                         'Administrador'}
                      </span>
                    </div>
                    <h3 className="text-base font-display font-bold text-slate-800 truncate">{member.name}</h3>
                  </div>

                  {/* Active Slide Switch */}
                  <div className="flex items-center gap-1">
                    <span className={`text-[10px] font-semibold ${member.active ? 'text-emerald-600' : 'text-slate-400'}`}>
                      {member.active ? 'En turno' : 'Inactivo'}
                    </span>
                    <button
                      onClick={() => handleToggleDutyStatus(member.id)}
                      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        member.active ? 'bg-emerald-500' : 'bg-slate-200'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                          member.active ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {/* Contact info */}
                <div className="space-y-1.5 text-xs text-slate-500 font-medium">
                  <p className="flex items-center gap-1.5 truncate">
                    <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    {member.phone}
                  </p>
                  <p className="flex items-center gap-1.5 truncate">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    {member.email}
                  </p>
                  <p className="flex items-center gap-1.5 font-semibold text-slate-600">
                    <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    {member.schedule.days} | {member.schedule.hours}
                  </p>
                  
                  {/* Dynamic Password Management Row */}
                  <div className="flex items-center gap-1.5 mt-2 bg-orange-500/5 border border-orange-500/10 rounded-xl p-2 text-[11px] text-slate-300">
                    <span className="text-orange-400 font-bold shrink-0">🔑 Clave:</span>
                    <input 
                      type="text" 
                      value={member.password || ''} 
                      onChange={(e) => {
                        const updatedValue = e.target.value;
                        const updatedStaff = staff.map(st => st.id === member.id ? { ...st, password: updatedValue } : st);
                        onUpdateStaff(updatedStaff);
                      }}
                      placeholder="Sin clave (Por defecto 1234)"
                      className="w-full bg-slate-100 hover:bg-slate-200/80 focus:bg-slate-200 border border-slate-200/60 rounded px-2 py-0.5 text-slate-800 font-mono font-bold outline-none focus:outline-none focus:ring-1 focus:ring-orange-300 select-text transition"
                    />
                  </div>
                </div>
              </div>

              {/* Mini Shift details block */}
              <div className="mt-4 pt-3 border-t border-slate-50">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Guardias Agendadas</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {shifts.filter(s => s.staffId === member.id).length > 0 ? (
                    shifts.filter(s => s.staffId === member.id).map(sh => (
                      <span key={sh.id} className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-md font-mono">
                        {sh.dayOfWeek.slice(0, 3)}: {sh.startTime}-{sh.endTime}
                      </span>
                    ))
                  ) : (
                    <span className="text-[10px] text-slate-400 italic font-normal">Sin guardias semanales agendadas</span>
                  )}
                </div>
              </div>

            </div>
          ))}
        </div>

        {/* Right: Shifts Calendar List (4 cols) */}
        <div className="lg:col-span-4 bg-white rounded-2xl p-5 border border-slate-100 shadow-xs space-y-4">
          <div>
            <h3 className="text-md font-display font-bold text-slate-800 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-slate-500" />
              Cronograma Semanal de Guardias
            </h3>
            <p className="text-xs text-slate-400">Control cronológico de horas cubiertas por día.</p>
          </div>

          <div className="space-y-3.5 max-h-[420px] overflow-y-auto pr-1">
            {daysOfWeek.map(day => {
              const dayShifts = shifts.filter(sh => sh.dayOfWeek.toLowerCase() === day.toLowerCase() || 
                                                    sh.dayOfWeek.toLowerCase().startsWith(day.slice(0, 3).toLowerCase()));
              
              return (
                <div key={day} className="space-y-1.5 pb-3 border-b border-slate-50 last:border-0 last:pb-0">
                  <h4 className="text-xs font-extrabold text-slate-900 border-l-2 border-slate-900 pl-2 uppercase tracking-wide">{day}</h4>
                  
                  {dayShifts.length > 0 ? (
                    <div className="space-y-1 pl-2">
                      {dayShifts.map(sh => (
                        <div key={sh.id} className="flex justify-between items-center text-xs p-2 bg-slate-50 rounded-xl hover:bg-slate-100 transition pr-1">
                          <div>
                            <p className="font-semibold text-slate-800">{sh.staffName}</p>
                            <span className="text-[9px] text-slate-400 uppercase font-bold font-mono">{sh.staffRole}</span>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono bg-slate-200/60 font-semibold text-slate-700 px-1.5 py-0.5 rounded">
                              {sh.startTime} - {sh.endTime}
                            </span>
                            <button
                              onClick={() => handleRemoveShift(sh.id)}
                              className="text-slate-300 hover:text-red-500 text-[11px] p-1 font-semibold transition"
                              title="Borrar guardia"
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[10px] text-slate-400 italic pl-2">Sin personal agendado para este día</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* MODAL 1: HIre STAFF OVERLAY */}
      {isAddingStaff && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50 animate-fade-in backdrop-blur-xs">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 border border-slate-100 shadow-xl space-y-4">
            
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="text-md font-display font-extrabold text-slate-800">Contratar Nuevo Integrante</h3>
              <button onClick={() => setIsAddingStaff(false)} className="text-slate-400 hover:text-slate-600 text-xs font-semibold">Cerrar</button>
            </div>

            <form onSubmit={handleHireStaff} className="space-y-3.5 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-slate-600">Nombre Completo:</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Andrés Martínez..."
                  value={staffName}
                  onChange={(e) => handleNameInputChange(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-600">Teléfono Celular:</label>
                  <input
                    type="tel"
                    placeholder="555-1234"
                    value={staffPhone}
                    onChange={(e) => setStaffPhone(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-600">Rol de Trabajo:</label>
                  <select
                    value={staffRole}
                    onChange={(e: any) => setStaffRole(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                  >
                    <option value="chef">Chef / Cocinero</option>
                    <option value="mesero">Mesero(a) Salón</option>
                    <option value="cajero">Cajero POS</option>
                    <option value="admin">Administrador</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-600">Correo Electrónico:</label>
                  <input
                    type="email"
                    placeholder="ejemplo@saborpos.com"
                    value={staffEmail}
                    onChange={(e) => setStaffEmail(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-orange-500 font-display">Clave de Acceso:</label>
                  <input
                    type="text"
                    placeholder="Auto-generada"
                    value={staffPassword}
                    onChange={(e) => setStaffPassword(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-orange-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-orange-400 font-bold text-slate-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-600">Días Ordinarios:</label>
                  <input
                    type="text"
                    placeholder="Lun - Vie"
                    value={staffDays}
                    onChange={(e) => setStaffDays(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-600">Horas Ordinarias:</label>
                  <input
                    type="text"
                    placeholder="08:00 - 16:00"
                    value={staffHours}
                    onChange={(e) => setStaffHours(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold transition mt-4"
              >
                Inscribir Empleado
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: ADD SHIFT SCHEDULE */}
      {isAddingShift && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50 animate-fade-in backdrop-blur-xs">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 border border-slate-100 shadow-xl space-y-4">
            
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="text-md font-display font-extrabold text-slate-800">Agendar Guardia Semanal</h3>
              <button onClick={() => setIsAddingShift(false)} className="text-slate-400 hover:text-slate-600 text-xs font-semibold">Cerrar</button>
            </div>

            <form onSubmit={handleAddShift} className="space-y-3.5 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-slate-600">Asignar a Empleado:</label>
                <select
                  required
                  value={shiftStaffId}
                  onChange={(e) => setShiftStaffId(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                >
                  <option value="">-- Selecciona Empleado --</option>
                  {staff.map(st => (
                    <option key={st.id} value={st.id}>{st.name} ({st.role})</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-600">Día de la Guardia:</label>
                <select
                  required
                  value={shiftDay}
                  onChange={(e) => setShiftDay(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                >
                  <option value="Lunes">Lunes</option>
                  <option value="Martes">Martes</option>
                  <option value="Miércoles">Miércoles</option>
                  <option value="Jueves">Jueves</option>
                  <option value="Viernes">Viernes</option>
                  <option value="Sábado">Sábado</option>
                  <option value="Domingo">Domingo</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-600">Hora Entrada:</label>
                  <input
                    type="time"
                    required
                    value={shiftStart}
                    onChange={(e) => setShiftStart(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-600">Hora Salida:</label>
                  <input
                    type="time"
                    required
                    value={shiftEnd}
                    onChange={(e) => setShiftEnd(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none font-mono"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold transition mt-4"
              >
                Añadir al Cronograma
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
