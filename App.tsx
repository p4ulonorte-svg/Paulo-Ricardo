
import React, { useState, useEffect } from 'react';
import { Employee, Absence } from './types';
import EmployeeForm from './components/EmployeeForm';
import WeeklyCalendar from './components/WeeklyCalendar';
import ConfirmationModal from './components/ConfirmationModal';
import VacationModal from './components/VacationModal';
import AbsenceModal from './components/AbsenceModal';
import AbsencesReport from './components/AbsencesReport';
import PayrollReport from './components/PayrollReport';
import SettingsTab from './components/SettingsTab';
import { NotificationService } from './services/notificationService';
import { calculateTimeOfService, formatTimeOfService } from './utils/dateUtils';

type ActiveTab = 'escala' | 'faltas' | 'pagamento' | 'equipe' | 'config';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('escala');
  const [employees, setEmployees] = useState<Employee[]>(() => {
    const saved = localStorage.getItem('escala_pro_employees');
    return saved ? JSON.parse(saved) : [];
  });

  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    employeeId: string | null;
    employeeName: string;
  }>({
    isOpen: false,
    employeeId: null,
    employeeName: ''
  });

  const [vacationModal, setVacationModal] = useState<{
    isOpen: boolean;
    employee: Employee | null;
  }>({
    isOpen: false,
    employee: null
  });

  const [absenceModal, setAbsenceModal] = useState<{
    isOpen: boolean;
    employee: Employee | null;
  }>({
    isOpen: false,
    employee: null
  });

  useEffect(() => {
    localStorage.setItem('escala_pro_employees', JSON.stringify(employees));
  }, [employees]);

  const handleAddEmployee = (empData: Omit<Employee, 'id' | 'absences'>) => {
    const newEmployee: Employee = {
      ...empData,
      id: crypto.randomUUID(),
      absences: []
    };
    setEmployees(prev => [...prev, newEmployee]);
    NotificationService.notify('Novo Funcionário', `${newEmployee.name} foi adicionado à equipe com sucesso!`, 'success');
  };

  const handleConfirmDelete = () => {
    if (modalState.employeeId) {
      setEmployees(prev => prev.filter(e => e.id !== modalState.employeeId));
      NotificationService.notify('Equipe Atualizada', 'Funcionário removido do sistema.', 'info');
    }
  };

  const handleSaveVacation = (id: string, start: string, end: string) => {
    setEmployees(prev => prev.map(emp => 
      emp.id === id ? { ...emp, vacationStart: start, vacationEnd: end } : emp
    ));
    NotificationService.notify('Férias Programadas', 'O período de descanso foi atualizado.', 'info');
  };

  const handleClearVacation = (id: string) => {
    setEmployees(prev => prev.map(emp => 
      emp.id === id ? { ...emp, vacationStart: undefined, vacationEnd: undefined } : emp
    ));
  };

  const handleSaveAbsence = (id: string, date: string, reason: string) => {
    const newAbsence: Absence = {
      id: crypto.randomUUID(),
      date,
      reason
    };
    const employee = employees.find(e => e.id === id);
    setEmployees(prev => prev.map(emp => 
      emp.id === id ? { ...emp, absences: [...emp.absences, newAbsence] } : emp
    ));
    NotificationService.notify('ALERTA: Falta Registrada', `${employee?.name} faltou em ${new Date(date).toLocaleDateString()}. Motivo: ${reason}`, 'alert');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 px-4 h-14 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-lg flex items-center justify-center shadow-lg">
            <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 text-white" xmlns="http://www.w3.org/2000/svg">
              <path d="M9 5H7C5.89543 5 5 5.89543 5 7V19C5 20.1046 5.89543 21 7 21H17C18.1046 21 19 20.1046 19 19V7C19 5.89543 18.1046 5 17 5H15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M9 5C9 3.89543 9.89543 3 11 3H13C14.1046 3 15 3.89543 15 5V7H9V5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <h1 className="text-lg font-black bg-gradient-to-r from-blue-800 to-indigo-700 bg-clip-text text-transparent">
            RocketsWork
          </h1>
        </div>
      </header>

      {/* pb-32 garante que o conteúdo não fique escondido atrás da barra flutuante */}
      <main className="flex-1 pb-32 overflow-x-hidden">
        <div className="max-w-4xl mx-auto p-4 space-y-4">
          
          {activeTab === 'equipe' && (
            <div className="space-y-4 animate-in slide-in-from-bottom-4 duration-300">
              <EmployeeForm onAdd={handleAddEmployee} />
              
              <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-100 bg-slate-50/50">
                  <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest">Equipe Ativa</h3>
                </div>
                <div className="divide-y divide-slate-100">
                  {employees.length === 0 ? (
                    <div className="p-12 text-center text-slate-400 text-sm font-medium italic">Nenhum funcionário ativo</div>
                  ) : (
                    employees.map(emp => (
                      <div key={emp.id} className="p-4 flex items-center justify-between active:bg-slate-50 transition-colors">
                        <div className="flex-1 min-w-0 pr-4">
                          <p className="font-black text-slate-800 truncate">{emp.name}</p>
                          <p className="text-[10px] text-blue-600 font-black uppercase tracking-tighter">
                            Serviço: {formatTimeOfService(calculateTimeOfService(emp.admissionDate))}
                          </p>
                        </div>
                        <div className="flex gap-1.5">
                          <button 
                            onClick={() => setAbsenceModal({ isOpen: true, employee: emp })}
                            className="w-10 h-10 flex items-center justify-center rounded-2xl bg-red-50 text-red-600 border border-red-100 active:scale-90 transition-transform"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                          </button>
                          <button 
                            onClick={() => setVacationModal({ isOpen: true, employee: emp })}
                            className="w-10 h-10 flex items-center justify-center rounded-2xl bg-purple-50 text-purple-600 border border-purple-100 active:scale-90 transition-transform"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'escala' && (
            <div className="animate-in fade-in duration-300">
              <WeeklyCalendar employees={employees} />
            </div>
          )}

          {activeTab === 'faltas' && (
            <div className="animate-in fade-in duration-300">
              <AbsencesReport employees={employees} />
            </div>
          )}

          {activeTab === 'pagamento' && (
            <div className="animate-in fade-in duration-300">
              <PayrollReport employees={employees} />
            </div>
          )}

          {activeTab === 'config' && (
            <div className="animate-in fade-in duration-300">
              <SettingsTab />
            </div>
          )}
        </div>
      </main>

      {/* Navegação Flutuante Elevada */}
      <div className="fixed bottom-6 left-4 right-4 z-50">
        <nav className="bg-white/95 backdrop-blur-md border border-slate-200 h-18 py-2 flex items-center justify-around px-2 shadow-[0_12px_40px_rgba(0,0,0,0.12)] rounded-[2rem]">
          <NavButton 
            active={activeTab === 'escala'} 
            onClick={() => setActiveTab('escala')} 
            label="Escala"
            icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
          />
          <NavButton 
            active={activeTab === 'faltas'} 
            onClick={() => setActiveTab('faltas')} 
            label="Faltas"
            icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>}
            color="red"
          />
          <NavButton 
            active={activeTab === 'pagamento'} 
            onClick={() => setActiveTab('pagamento')} 
            label="Pagos"
            icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            color="green"
          />
          <NavButton 
            active={activeTab === 'equipe'} 
            onClick={() => setActiveTab('equipe')} 
            label="Equipe"
            icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>}
          />
          <NavButton 
            active={activeTab === 'config'} 
            onClick={() => setActiveTab('config')} 
            label="Ajustes"
            icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
          />
        </nav>
      </div>

      <ConfirmationModal
        isOpen={modalState.isOpen}
        title="Remover"
        message={`Deseja remover ${modalState.employeeName}?`}
        onClose={() => setModalState(prev => ({ ...prev, isOpen: false }))}
        onConfirm={handleConfirmDelete}
      />
      <VacationModal
        isOpen={vacationModal.isOpen}
        employee={vacationModal.employee}
        onClose={() => setVacationModal({ isOpen: false, employee: null })}
        onSave={handleSaveVacation}
        onClear={handleClearVacation}
      />
      <AbsenceModal
        isOpen={absenceModal.isOpen}
        employee={absenceModal.employee}
        onClose={() => setAbsenceModal({ isOpen: false, employee: null })}
        onSave={handleSaveAbsence}
      />
    </div>
  );
};

interface NavButtonProps {
  active: boolean;
  onClick: () => void;
  label: string;
  icon: React.ReactNode;
  color?: 'blue' | 'red' | 'green';
}

const NavButton: React.FC<NavButtonProps> = ({ active, onClick, label, icon, color = 'blue' }) => {
  const colorClasses = {
    blue: active ? 'text-blue-600' : 'text-slate-400',
    red: active ? 'text-red-600' : 'text-slate-400',
    green: active ? 'text-green-600' : 'text-slate-400'
  };

  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center justify-center gap-1 w-full transition-all ${colorClasses[color]}`}
    >
      <div className={`transition-transform duration-300 ${active ? 'scale-110 -translate-y-0.5' : 'scale-100'}`}>
        {icon}
      </div>
      <span className={`text-[8px] font-black uppercase tracking-tighter ${active ? 'opacity-100' : 'opacity-40'}`}>
        {label}
      </span>
      {active && <div className={`w-1 h-1 rounded-full bg-current mt-0.5`} />}
    </button>
  );
};

export default App;
