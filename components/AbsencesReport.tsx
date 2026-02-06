
import React from 'react';
import { Employee } from '../types';

interface AbsencesReportProps {
  employees: Employee[];
}

const AbsencesReport: React.FC<AbsencesReportProps> = ({ employees }) => {
  const allAbsences = employees.flatMap(emp => 
    emp.absences.map(abs => ({
      ...abs,
      employeeName: emp.name,
      employeeId: emp.id
    }))
  ).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="space-y-6">
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
        <h2 className="text-base font-bold text-slate-800 flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center text-red-600">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
          </div>
          Histórico de Faltas
        </h2>

        <div className="grid grid-cols-2 gap-3">
          {employees.map(emp => (
            <div key={emp.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
              <div className="truncate pr-2">
                <p className="text-[10px] font-bold text-slate-400 uppercase truncate">{emp.name.split(' ')[0]}</p>
                <p className="text-sm font-black text-slate-700">{emp.absences.length}</p>
              </div>
              <div className="w-6 h-6 rounded-full bg-red-100 flex items-center justify-center text-[10px] font-bold text-red-600">!</div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Linha do Tempo</p>
        
        {allAbsences.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl text-center text-slate-400 text-sm border border-dashed border-slate-200">
            Nenhuma ocorrência registrada.
          </div>
        ) : (
          <div className="relative space-y-4 before:absolute before:inset-0 before:ml-5 before:-translate-x-px before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 before:to-transparent">
            {allAbsences.map(abs => (
              <div key={abs.id} className="relative flex items-center justify-between p-4 bg-white rounded-2xl shadow-sm border border-slate-100 ml-10 active:scale-[0.98] transition-transform">
                <div className="absolute -left-10 w-8 h-8 rounded-full bg-red-600 border-4 border-white shadow-sm flex items-center justify-center z-10 text-white text-[10px] font-black">
                  {new Date(abs.date).getDate()}
                </div>
                <div className="flex-1">
                  <p className="text-[9px] font-black text-slate-400 uppercase mb-1">
                    {new Date(abs.date).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
                  </p>
                  <h4 className="font-bold text-slate-800 text-sm">{abs.employeeName}</h4>
                  <p className="text-xs text-red-500 font-medium mt-1 inline-block bg-red-50 px-2 py-0.5 rounded-lg border border-red-100">
                    {abs.reason}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AbsencesReport;
