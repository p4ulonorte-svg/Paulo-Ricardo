
import React, { useState, useEffect } from 'react';
import { NotificationService } from '../services/notificationService';

const SettingsTab: React.FC = () => {
  const [permission, setPermission] = useState<NotificationPermission>('default');

  useEffect(() => {
    if ('Notification' in window) {
      setPermission(Notification.permission);
    }
  }, []);

  const handleRequestPermission = async () => {
    const granted = await NotificationService.requestPermission();
    setPermission(granted ? 'granted' : 'denied');
    if (granted) {
      NotificationService.notify('Sistema Ativado!', 'Você receberá notificações visuais, sonoras e vibrações.', 'success');
    }
  };

  const copyAppUrl = () => {
    const rawUrl = window.location.href;
    
    // REGEX BLINDADO: Procura por http ou https e pega tudo até o primeiro .goog/ ou fim do domínio
    // Isso remove o prefixo blob: e qualquer ID de sessão após o domínio.
    const match = rawUrl.match(/(https?:\/\/[^/]+\.goog\/|https?:\/\/[^/]+\/)/);
    const cleanUrl = match ? match[0] : rawUrl;

    navigator.clipboard.writeText(cleanUrl).then(() => {
      NotificationService.notify('Link Extraído!', 'O link HTTPS real foi copiado. Use este link no PWABuilder.', 'success');
    }).catch(() => {
      prompt("Não foi possível copiar automaticamente. Copie este link:", cleanUrl);
    });
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
        <h2 className="text-xl font-black text-slate-800 mb-2">Configurações</h2>
        <p className="text-sm text-slate-500 font-medium">Prepare seu app para instalação no Android.</p>
      </div>

      <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-200 space-y-6">
        <div className="p-4 bg-blue-600 rounded-2xl text-white shadow-lg shadow-blue-100">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
            </div>
            <div>
              <p className="font-black text-sm">Gerar APK (Android)</p>
              <p className="text-[10px] opacity-80 font-bold uppercase tracking-widest">Procedimento Obrigatório</p>
            </div>
          </div>
          <p className="text-[11px] mb-4 opacity-90 leading-tight">
            Para criar o aplicativo, você <b>não pode</b> usar o link da barra de endereços (que começa com <i>blob</i>). Clique no botão abaixo para obter o link real.
          </p>
          <button 
            onClick={copyAppUrl}
            className="w-full py-3 bg-white text-blue-600 font-black text-xs rounded-xl active:scale-95 transition-transform flex items-center justify-center gap-2"
          >
            OBTER LINK REAL (HTTPS)
          </button>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-500">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
            </div>
            <div>
              <p className="font-bold text-slate-800">Notificações</p>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                {permission === 'granted' ? 'Ativado' : 'Configurar'}
              </p>
            </div>
          </div>
          {permission !== 'granted' && (
            <button 
              onClick={handleRequestPermission}
              className="px-4 py-2 bg-slate-200 text-slate-700 text-xs font-black rounded-xl active:scale-95 transition-transform"
            >
              ATIVAR
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default SettingsTab;
