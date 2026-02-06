
import React, { useState, useMemo } from 'react';
import { Employee, WeekDay, WEEKDAY_LABELS } from '../types';
import { calculateTimeOfService, formatTimeOfService, isDateInPeriod } from '../utils/dateUtils';

interface WeeklyCalendarProps {
  employees: Employee[];
}

const WeeklyCalendar: React.FC<WeeklyCalendarProps> = ({ employees }) => {
  const [currentWeekOffset, setCurrentWeekOffset] = useState(0);

  const weekDates = useMemo(() => {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay() + (currentWeekOffset * 7));
    
    return Array.from({ length: 7 }, (_, i) => {
      const day = new Date(startOfWeek);
      day.setDate(startOfWeek.getDate() + i);
      return day;
    });
  }, [currentWeekOffset]);

  const getDayStatus = (employee: Employee, date: Date): 'working' | 'off' | 'vacation' | 'absence' => {
    const dateStr = date.toISOString().split('T')[0];
    if (employee.absences.some(abs => abs.date === dateStr)) return 'absence';
    if (isDateInPeriod(date, employee.vacationStart, employee.vacationEnd)) return 'vacation';
    const admissionDate = new Date(employee.admissionDate);
    const compareDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const compareAdmission = new Date(admissionDate.getFullYear(), admissionDate.getMonth(), admissionDate.getDate());
    if (compareDate < compareAdmission) return 'off';
    const dayOfWeek = date.getDay() as WeekDay;
    return dayOfWeek === employee.offDay ? 'off' : 'working';
  };

  const dailyCoverage = useMemo(() => {
    return weekDates.map(date => {
      return employees.reduce((acc, emp) => acc + (getDayStatus(emp, date) === 'working' ? 1 : 0), 0);
    });
  }, [weekDates, employees]);

  const formatDate = (date: Date) => date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
        <div className="flex items-center gap-2">
          <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span className="text-sm font-bold text-slate-700 capitalize">
            {weekDates[0].toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' })}
          </span>
        </div>
        <div className="flex gap-1">
          <button 
            onClick={() => setCurrentWeekOffset(prev => prev - 1)}
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-600 active:bg-slate-100"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          </button>
          <button 
            onClick={() => setCurrentWeekOffset(0)}
            className="px-2 text-[10px] font-bold text-blue-600 uppercase"
          >
            Hoje
          </button>
          <button 
            onClick={() => setCurrentWeekOffset(prev => prev + 1)}
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-600 active:bg-slate-100"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
          </button>
        </div>
      </div>

      <div className="overflow-x-auto relative scrollbar-hide">
        <table className="w-full text-[11px] border-collapse">
          <thead>
            <tr className="bg-slate-50/30 border-b border-slate-100">
              <th className="sticky left-0 z-20 bg-slate-50 py-3 px-3 text-left font-bold text-slate-400 uppercase w-28 shadow-[2px_0_5px_rgba(0,0,0,0.02)]">Nome</th>
              {weekDates.map((date, idx) => (
                <th key={idx} className="py-3 px-2 text-center min-w-[50px]">
                  <div className="text-[10px] font-bold text-slate-400">{WEEKDAY_LABELS[date.getDay() as WeekDay].substring(0, 3)}</div>
                  <div className="text-slate-700 font-bold">{formatDate(date)}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {employees.length === 0 ? (
              <tr><td colSpan={8} className="py-12 text-center text-slate-400 italic">Cadastre funcionários para ver a escala.</td></tr>
            ) : (
              employees.map((emp) => (
                <tr key={emp.id} className="border-b border-slate-50 last:border-0 group active:bg-blue-50/30 transition-colors">
                  <td className="sticky left-0 z-20 bg-white py-3 px-3 font-bold text-slate-800 shadow-[2px_0_5px_rgba(0,0,0,0.02)] group-active:bg-blue-50/10 truncate max-w-[112px]">
                    {emp.name.split(' ')[0]}
                  </td>
                  {weekDates.map((date, idx) => {
                    const status = getDayStatus(emp, date);
                    const isToday = date.toDateString() === new Date().toDateString();
                    return (
                      <td key={idx} className={`py-3 px-1 text-center ${isToday ? 'bg-blue-50/30' : ''}`}>
                        <StatusIcon status={status} />
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
          <tfoot className="bg-slate-50/50">
            <tr>
              <td className="sticky left-0 z-20 bg-slate-50 py-2 px-3 text-[9px] font-black text-slate-400 uppercase shadow-[2px_0_5px_rgba(0,0,0,0.02)]">Cobertura</td>
              {dailyCoverage.map((count, idx) => (
                <td key={idx} className="py-2 text-center">
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${count < 3 && employees.length > 0 ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
                    {count}
                  </span>
                </td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>
      
      <div className="p-3 bg-slate-50/30 flex flex-wrap gap-3 border-t border-slate-100 justify-center">
        <LegendItem color="bg-green-100" label="Trabalho" />
        <LegendItem color="bg-orange-100" label="Folga" />
        <LegendItem color="bg-purple-100" label="Férias" />
        <LegendItem color="bg-red-100" label="Falta" />
      </div>
    </div>
  );
};

const StatusIcon = ({ status }: { status: string }) => {
  const configs: Record<string, { bg: string, text: string, label: string }> = {
    working: { bg: 'bg-green-100', text: 'text-green-700', label: 'T' },
    off: { bg: 'bg-orange-100', text: 'text-orange-700', label: 'F' },
    vacation: { bg: 'bg-purple-100', text: 'text-purple-700', label: 'V' },
    absence: { bg: 'bg-red-100', text: 'text-red-700', label: 'A' },
  };
  const config = configs[status];
  return (
    <span className={`inline-flex items-center justify-center w-7 h-7 rounded-lg ${config.bg} ${config.text} text-[10px] font-black shadow-sm ring-1 ring-white/50`}>
      {config.label}
    </span>
  );
};

const LegendItem = ({ color, label }: { color: string, label: string }) => (
  <div className="flex items-center gap-1.5">
    <span className={`w-2 h-2 rounded-full ${color}`}></span>
    <span className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter">{label}</span>
  </div>
);

export default WeeklyCalendar;
