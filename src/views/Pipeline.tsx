import React, { useState } from 'react';
import { useAppStore } from '../store';
import { Lead, Status } from '../types';

export default function Pipeline() {
  const { leads, scripts, updateLead, addHistory } = useAppStore();
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const pipelineStatuses: { id: Status; title: string; color: string; icon: string }[] = [
    { id: 'novo', title: 'Novos', color: 'bg-primary', icon: 'fiber_new' },
    { id: 'pendente', title: 'Contatados', color: 'bg-secondary', icon: 'forum' },
    { id: 'negociacao', title: 'Em Negociação', color: 'bg-tertiary', icon: 'handshake' }
  ];

  const handleMoveLead = (leadId: string, newStatus: Status) => {
    const lead = leads.find(l => l.id === leadId);
    if (lead && lead.status !== newStatus) {
      updateLead(leadId, { ...lead, status: newStatus });
      addHistory(leadId, `Movido para: ${pipelineStatuses.find(s => s.id === newStatus)?.title}`);
      showToast(`Lead movido para ${pipelineStatuses.find(s => s.id === newStatus)?.title}`);
    }
  };

  const handleDragStart = (e: React.DragEvent, leadId: string) => {
    e.dataTransfer.setData('leadId', leadId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); // Necessary to allow dropping
  };

  const handleDrop = (e: React.DragEvent, status: Status) => {
    e.preventDefault();
    const leadId = e.dataTransfer.getData('leadId');
    if (leadId) {
      handleMoveLead(leadId, status);
    }
  };

  const handleCloseClient = (id: string) => {
    const lead = leads.find(l => l.id === id);
    if (lead) {
      updateLead(id, { ...lead, status: 'fechado' });
      addHistory(id, 'Cliente fechado com sucesso! Movido para o CRM.');
      showToast('Cliente fechado! Movido para o CRM.');
    }
  };

  const handleRejectClient = (id: string) => {
    const lead = leads.find(l => l.id === id);
    if (lead) {
      updateLead(id, { ...lead, status: 'recusado' });
      addHistory(id, 'Cliente não fechou. Lead marcado como recusado. Será excluído em 24h.');
      showToast('Lead marcado como não fechado. Será excluído em 24h.');
    }
  };

  const handleWhatsApp = (whatsapp: string, scriptContent?: string) => {
    let url = `https://wa.me/${whatsapp.replace(/\D/g, '')}`;
    if (scriptContent) {
      url += `?text=${encodeURIComponent(scriptContent)}`;
    }
    window.open(url, '_blank');
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto h-[calc(100vh-120px)] flex flex-col">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-6 shrink-0">
        <div>
          <h2 className="text-4xl font-extrabold tracking-tight text-on-surface mb-2 font-headline">Pipeline de Vendas</h2>
          <p className="text-on-surface-variant max-w-lg">Arraste e solte os leads entre as colunas para atualizar o status.</p>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="flex-1 flex gap-6 overflow-x-auto pb-4 snap-x">
        {pipelineStatuses.map(column => {
          const columnLeads = leads.filter(l => l.status === column.id);
          
          return (
            <div 
              key={column.id} 
              className="flex-1 min-w-[320px] max-w-[400px] bg-surface-container-low rounded-2xl border border-outline-variant/10 flex flex-col snap-center"
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, column.id)}
            >
              {/* Column Header */}
              <div className="p-4 border-b border-outline-variant/10 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-lg ${column.color}/20 flex items-center justify-center`}>
                    <span className={`material-symbols-outlined text-[18px] text-${column.color.replace('bg-', '')}`}>{column.icon}</span>
                  </div>
                  <h3 className="font-bold text-on-surface font-headline">{column.title}</h3>
                </div>
                <span className="bg-surface-container-highest text-on-surface-variant text-xs font-bold px-2.5 py-1 rounded-full">
                  {columnLeads.length}
                </span>
              </div>

              {/* Column Content (Scrollable) */}
              <div className="flex-1 p-4 overflow-y-auto space-y-4">
                {columnLeads.map(lead => (
                  <div 
                    key={lead.id} 
                    draggable
                    onDragStart={(e) => handleDragStart(e, lead.id)}
                    className="bg-surface-container rounded-xl border border-outline-variant/10 shadow-sm p-4 cursor-grab active:cursor-grabbing hover:border-primary/30 hover:shadow-md transition-all group"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <h4 className="font-bold text-on-surface font-headline leading-tight">{lead.name}</h4>
                    </div>
                    
                    {lead.notes && (
                      <p className="text-xs text-on-surface-variant line-clamp-2 mb-4 bg-surface-container-highest p-2 rounded-lg">
                        {lead.notes}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-2 mb-4">
                      {lead.whatsapp && (
                        <>
                          <button
                            onClick={() => handleWhatsApp(lead.whatsapp)}
                            className="flex items-center gap-1.5 text-[10px] font-bold text-green-600 hover:text-green-700 bg-green-50 dark:bg-green-900/20 px-2 py-1.5 rounded-lg transition-colors border border-green-200 dark:border-green-900/30"
                          >
                            <span className="material-symbols-outlined text-[14px]">chat</span>
                            WhatsApp
                          </button>
                          {scripts.length > 0 && (
                            <button
                              onClick={() => handleWhatsApp(lead.whatsapp, scripts[0].content)}
                              className="flex items-center gap-1.5 text-[10px] font-bold text-primary hover:text-primary-dim bg-primary/10 px-2 py-1.5 rounded-lg transition-colors border border-primary/20"
                              title="Enviar primeiro script"
                            >
                              <span className="material-symbols-outlined text-[14px]">send</span>
                              Script Rápido
                            </button>
                          )}
                        </>
                      )}
                      {lead.followUpDate && (
                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-amber-600 dark:text-amber-500 bg-amber-50 dark:bg-amber-900/10 px-2 py-1.5 rounded-lg border border-amber-200 dark:border-amber-900/30">
                          <span className="material-symbols-outlined text-[14px]">event</span>
                          {new Date(lead.followUpDate).toLocaleDateString('pt-BR')}
                        </div>
                      )}
                    </div>

                    {/* Actions (Only visible on hover or if it's the last column) */}
                    <div className={`grid grid-cols-2 gap-2 pt-3 border-t border-outline-variant/10 ${column.id === 'negociacao' ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'} transition-opacity`}>
                      <button
                        onClick={() => handleRejectClient(lead.id)}
                        className="flex items-center justify-center gap-1 bg-error/10 hover:bg-error/20 text-error py-2 rounded-lg transition-colors text-[10px] font-bold uppercase tracking-wider"
                      >
                        <span className="material-symbols-outlined text-[16px]">cancel</span>
                        Perdido
                      </button>
                      
                      <button
                        onClick={() => handleCloseClient(lead.id)}
                        className="flex items-center justify-center gap-1 bg-secondary/10 hover:bg-secondary/20 text-secondary py-2 rounded-lg transition-colors text-[10px] font-bold uppercase tracking-wider"
                      >
                        <span className="material-symbols-outlined text-[16px]">check_circle</span>
                        Ganho
                      </button>
                    </div>
                  </div>
                ))}

                {columnLeads.length === 0 && (
                  <div className="h-32 flex flex-col items-center justify-center border-2 border-dashed border-outline-variant/20 rounded-xl text-on-surface-variant">
                    <span className="material-symbols-outlined text-3xl mb-2 opacity-50">drag_indicator</span>
                    <span className="text-xs font-medium">Arraste leads para cá</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-4 right-4 bg-surface-container-highest text-on-surface px-4 py-2 rounded-lg shadow-lg z-[70] animate-fade-in border border-outline-variant/20">
          {toastMessage}
        </div>
      )}
    </div>
  );
}
