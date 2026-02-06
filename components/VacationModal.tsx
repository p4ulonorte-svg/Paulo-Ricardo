
import React, { useState, useEffect } from 'react';
import { Employee } from '../types';

interface VacationModalProps {
  isOpen: boolean;
  employee: Employee | null;
  onClose: () => void;
  onSave: (id: string, start: string, end: string) => void;
  onClear: (id: string) => void;
}

const VacationModal: React.FC<VacationModalProps> = ({ isOpen, employee, onClose, onSave, onClear }) => {
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');

  useEffect(() => {
    if (employee) {
      setStart(employee.vacationStart || '');
      setEnd(employee.vacationEnd || '');
    }
  }, [employee, isOpen]);

  if (!isOpen || !employee) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (start && end) {
      onSave(employee.id, start, end);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-slate-100 transform animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-slate-900">Programar Férias</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l18 18" />
            </svg>
          </button>
        </div>

        <div className="mb-6 p-4 bg-blue-50 rounded-xl border border-blue-100">
          <p className="text-xs font-bold text-blue-400 uppercase tracking-widest mb-1">Funcionário</p>
          <p className="text-slate-700 font-semibold">{employee.name}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Início</label>
              <input
                type="date"
                required
                value={start}
                onChange={(e) => setStart(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Término</label>
              <input
                type="date"
                required
                value={end}
                min={start}
                onChange={(e) => setEnd(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
              />
            </div>
          </div>

          <div className="pt-4 flex flex-col gap-2">
            <button
              type="submit"
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2.5 rounded-xl transition-colors shadow-md shadow-purple-200"
            >
              Salvar Período de Férias
            </button>
            {employee.vacationStart && (
              <button
                type="button"
                onClick={() => {
                  onClear(employee.id);
                  onClose();
                }}
                className="w-full bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-600 font-medium py-2 rounded-xl transition-all"
              >
                Remover Férias Atual
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default VacationModal;
