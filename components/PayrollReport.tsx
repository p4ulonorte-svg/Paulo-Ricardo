
import React, { useState } from 'react';
import { Employee } from '../types';

interface PayrollReportProps {
  employees: Employee[];
}

const PayrollReport: React.FC<PayrollReportProps> = ({ employees }) => {
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  const getAbsencesInMonth = (employee: Employee) => {
    return employee.absences.filter(abs => {
      const absDate = new Date(abs.date);
      return absDate.getMonth() === selectedMonth && absDate.getFullYear() === selectedYear;
    });
  };

  return (
    <div className="space-y-4">
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center text-green-600">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </div>
            Pagamentos da Equipe
          </h2>
          <span className="text-[10px] font-black bg-blue-100 text-blue-700 px-2 py-0.5 rounded uppercase">Dia 05</span>
        </div>
        
        <div className="flex gap-2">
          <select 
            value={selectedMonth} 
            onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
            className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-green-500 appearance-none"
          >
            {months.map((m, i) => <option key={i} value={i}>{m}</option>)}
          </select>
          <select 
            value={selectedYear} 
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-green-500 appearance-none"
          >
            {[2024, 2025].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>

      <div className="space-y-3">
        {employees.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl text-center text-slate-400 text-sm border border-dashed border-slate-300">
            Nenhum funcionário para calcular pagamentos.
          </div>
        ) : (
          employees.map(emp => {
            const dailyRate = emp.baseSalary / 30;
            const monthAbsences = getAbsencesInMonth(emp);
            const deduction = monthAbsences.length * dailyRate;
            const netSalary = emp.baseSalary - deduction;

            return (
              <div key={emp.id} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-3 active:scale-[0.98] transition-transform">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-slate-800">{emp.name}</h4>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Diária: {formatCurrency(dailyRate)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-black text-slate-900 leading-none">{formatCurrency(netSalary)}</p>
                    <span className="text-[9px] font-black text-green-600 uppercase tracking-widest">Líquido</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-50">
                  <div className="p-2 bg-slate-50 rounded-lg">
                    <p className="text-[9px] font-bold text-slate-400 uppercase">Base</p>
                    <p className="text-xs font-bold text-slate-600">{formatCurrency(emp.baseSalary)}</p>
                  </div>
                  <div className="p-2 bg-red-50 rounded-lg">
                    <p className="text-[9px] font-bold text-red-400 uppercase">Faltas ({monthAbsences.length})</p>
                    <p className="text-xs font-bold text-red-600">-{formatCurrency(deduction)}</p>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="p-4 bg-blue-600 rounded-2xl text-white shadow-lg shadow-blue-200">
        <h5 className="text-xs font-black uppercase tracking-widest mb-2 flex items-center gap-1">
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          Lembrete de Fechamento
        </h5>
        <p className="text-[11px] leading-relaxed opacity-90 font-medium">
          O cálculo baseia-se no mês comercial de 30 dias. Registre todas as faltas até o dia 04 para garantir o fechamento correto em 05/{selectedMonth + 1}.
        </p>
      </div>
    </div>
  );
};

export default PayrollReport;
