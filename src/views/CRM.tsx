import React, { useState } from 'react';
import { useAppStore } from '../store';
import { Lead } from '../types';

export default function CRM() {
  const { leads, updateLead, addHistory } = useAppStore();
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [notes, setNotes] = useState('');
  const [projectValue, setProjectValue] = useState('');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const closedLeads = leads.filter(l => l.status === 'fechado');

  const totalRevenue = closedLeads.reduce((acc, lead) => {
    const value = parseFloat(lead.customData?.projectValue || '0');
    return acc + (isNaN(value) ? 0 : value);
  }, 0);

  const handleSaveNotes = () => {
    if (editingLead) {
      updateLead(editingLead.id, { 
        ...editingLead, 
        notes,
        customData: {
          ...editingLead.customData,
          projectValue: projectValue
        }
      });
      addHistory(editingLead.id, 'Anotações e valores do CRM atualizados');
      showToast('Dados salvos com sucesso!');
      setEditingLead(null);
    }
  };

  const handleWhatsApp = (whatsapp: string) => {
    const url = `https://wa.me/${whatsapp.replace(/\D/g, '')}`;
    window.open(url, '_blank');
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
        <div>
          <h2 className="text-4xl font-extrabold tracking-tight text-on-surface mb-2 font-headline">CRM Clientes</h2>
          <p className="text-on-surface-variant max-w-lg">Gerencie sua base de clientes ativos, acompanhe o progresso dos projetos e mantenha anotações estratégicas centralizadas.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="bg-surface-container-low p-4 rounded-xl flex items-center gap-4 border border-outline-variant/10">
            <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center">
              <span className="material-symbols-outlined text-secondary" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
            </div>
            <div>
              <p className="text-xs text-on-surface-variant font-medium uppercase tracking-wider">Clientes Ativos</p>
              <p className="text-xl font-bold text-on-surface font-headline">{closedLeads.length}</p>
            </div>
          </div>
          <div className="bg-surface-container-low p-4 rounded-xl flex items-center gap-4 border border-outline-variant/10">
            <div className="w-10 h-10 rounded-full bg-primary-container/20 flex items-center justify-center">
              <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>trending_up</span>
            </div>
            <div>
              <p className="text-xs text-on-surface-variant font-medium uppercase tracking-wider">Taxa Mensal</p>
              <p className="text-xl font-bold text-on-surface font-headline">+12%</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {closedLeads.map(lead => (
          <div key={lead.id} className="bg-surface-container rounded-xl overflow-hidden flex flex-col group hover:bg-surface-container-high transition-all duration-300 border border-outline-variant/10">
            <div className="p-6 flex-1">
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-xl bg-slate-800 overflow-hidden ring-1 ring-outline-variant/15 flex items-center justify-center text-xl font-bold text-slate-400">
                    {lead.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-on-surface font-headline">{lead.name}</h3>
                    <p className="text-xs text-on-surface-variant">Cliente</p>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest bg-secondary-container text-on-secondary-container">
                  Cliente Ativo
                </span>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center gap-3 text-on-surface-variant">
                  <span className="material-symbols-outlined text-primary text-sm">call</span>
                  <button onClick={() => handleWhatsApp(lead.whatsapp)} className="text-sm font-medium hover:text-primary transition-colors">
                    {lead.whatsapp}
                  </button>
                </div>
                {lead.instagram && (
                  <div className="flex items-center gap-3 text-on-surface-variant">
                    <span className="material-symbols-outlined text-primary text-sm">mail</span>
                    <a href={lead.instagram.startsWith('http') ? lead.instagram : `https://instagram.com/${lead.instagram}`} target="_blank" rel="noreferrer" className="text-sm hover:text-primary transition-colors">
                      {lead.instagram}
                    </a>
                  </div>
                )}
                <div className="flex items-center gap-3 text-on-surface-variant">
                  <span className="material-symbols-outlined text-primary text-sm">calendar_today</span>
                  <span className="text-sm">Cliente desde: <span className="text-on-surface font-medium">{new Date(lead.createdAt).toLocaleDateString('pt-BR')}</span></span>
                </div>
                
                <div className="pt-4 border-t border-outline-variant/10">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2 text-primary">
                      <span className="material-symbols-outlined text-sm">sticky_note_2</span>
                      <span className="text-xs font-bold uppercase tracking-tighter">Anotações do Projeto</span>
                    </div>
                    {lead.customData?.projectValue && (
                      <div className="text-xs font-bold text-secondary bg-secondary/10 px-2 py-1 rounded-md">
                        R$ {parseFloat(lead.customData.projectValue).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </div>
                    )}
                  </div>
                  <div className="bg-surface-container-highest p-3 rounded-lg">
                    <p className="text-xs text-on-surface-variant leading-relaxed whitespace-pre-wrap">
                      {lead.notes || 'Nenhuma anotação registrada.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="px-6 py-4 bg-surface-container-low flex justify-between items-center group-hover:bg-surface-container-highest transition-colors border-t border-outline-variant/10">
              <button onClick={() => { setEditingLead(lead); setNotes(lead.notes); setProjectValue(lead.customData?.projectValue || ''); }} className="text-xs font-bold text-primary hover:underline">Ver Detalhes / Editar</button>
              <div className="flex gap-2">
                <button onClick={() => { setEditingLead(lead); setNotes(lead.notes); setProjectValue(lead.customData?.projectValue || ''); }} className="p-2 hover:bg-slate-700/50 rounded-lg text-on-surface-variant transition-colors">
                  <span className="material-symbols-outlined text-lg">edit</span>
                </button>
              </div>
            </div>
          </div>
        ))}

        {closedLeads.length === 0 && (
          <div className="col-span-full flex-1 flex flex-col items-center justify-center min-h-[400px] bg-surface-container-low rounded-3xl border-none relative overflow-hidden">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/5 blur-[120px] rounded-full pointer-events-none"></div>
            <div className="relative z-10 flex flex-col items-center text-center max-w-sm px-6">
              <div className="w-24 h-24 bg-surface-container-highest rounded-full flex items-center justify-center mb-6 shadow-inner">
                <span className="material-symbols-outlined text-5xl text-on-surface-variant" data-icon="hub" style={{ fontVariationSettings: "'FILL' 0" }}>hub</span>
              </div>
              <h3 className="text-2xl font-headline font-bold text-on-surface mb-3">Nenhum cliente fechado</h3>
              <p className="text-on-surface-variant text-sm leading-relaxed mb-8">
                Continue prospectando para trazer clientes para o seu CRM!
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Secondary Insight Section (Asymmetric Layout) */}
      <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-surface-container-low p-8 rounded-2xl relative overflow-hidden border border-outline-variant/5">
          <div className="relative z-10">
            <h3 className="text-2xl font-bold text-on-surface mb-4 font-headline">Saúde da Carteira</h3>
            <div className="flex flex-wrap gap-8">
              <div>
                <p className="text-sm text-on-surface-variant mb-1">Satisfação Média</p>
                <p className="text-3xl font-extrabold text-secondary font-headline">4.9/5</p>
              </div>
              <div className="h-12 w-px bg-outline-variant/20"></div>
              <div>
                <p className="text-sm text-on-surface-variant mb-1">Taxa de Retenção</p>
                <p className="text-3xl font-extrabold text-primary font-headline">94%</p>
              </div>
              <div className="h-12 w-px bg-outline-variant/20"></div>
              <div>
                <p className="text-sm text-on-surface-variant mb-1">Receita Total</p>
                <p className="text-3xl font-extrabold text-on-surface font-headline">R$ {totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
              </div>
            </div>
          </div>
          {/* Abstract Decoration */}
          <div className="absolute -right-10 -bottom-10 opacity-10">
            <span className="material-symbols-outlined text-[200px]" style={{ fontVariationSettings: "'wght' 200" }}>hub</span>
          </div>
        </div>
        <div className="bg-primary/10 p-8 rounded-2xl border border-primary/20 flex flex-col justify-center">
          <h4 className="text-lg font-bold text-primary mb-2 font-headline">Próxima Reunião</h4>
          <p className="text-sm text-on-surface-variant mb-4">Apresentação de Performance Trimestral para TechNova Inc.</p>
          <div className="flex items-center gap-3 text-on-surface mb-6">
            <span className="material-symbols-outlined">schedule</span>
            <span className="text-sm font-semibold">Hoje, às 14:30</span>
          </div>
          <button className="w-full bg-primary py-3 rounded-xl text-on-primary-container font-bold hover:opacity-90 transition-opacity">
            Acessar Sala Virtual
          </button>
        </div>
      </div>

      {/* Edit Notes Modal */}
      {editingLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-surface-container-low rounded-2xl w-full max-w-lg shadow-xl overflow-hidden">
            <div className="flex justify-between items-center p-4 border-b border-outline-variant/20">
              <h3 className="text-lg font-bold font-headline">Anotações do Cliente</h3>
              <button onClick={() => setEditingLead(null)} className="text-on-surface-variant hover:text-on-surface">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1 text-on-surface-variant">Valor do Contrato (R$)</label>
                <input 
                  type="number"
                  value={projectValue} 
                  onChange={e => setProjectValue(e.target.value)} 
                  className="w-full px-3 py-2 bg-surface-container border border-outline-variant/20 rounded-lg focus:ring-2 focus:ring-primary outline-none text-on-surface mb-4"
                  placeholder="Ex: 5000"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 text-on-surface-variant">Detalhes do Projeto / Observações</label>
                <textarea 
                  rows={6} 
                  value={notes} 
                  onChange={e => setNotes(e.target.value)} 
                  className="w-full px-3 py-2 bg-surface-container border border-outline-variant/20 rounded-lg focus:ring-2 focus:ring-primary outline-none text-on-surface"
                  placeholder="Registre aqui os detalhes do serviço, valores, prazos, etc."
                ></textarea>
              </div>
              <div className="pt-4 flex justify-end gap-3">
                <button onClick={() => setEditingLead(null)} className="px-4 py-2 text-on-surface-variant hover:bg-surface-container rounded-lg transition-colors">Cancelar</button>
                <button onClick={handleSaveNotes} className="px-4 py-2 bg-primary hover:bg-primary-dim text-on-primary rounded-lg transition-colors">Salvar Dados</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-4 right-4 bg-surface-container-highest text-on-surface px-4 py-2 rounded-lg shadow-lg z-[70] animate-fade-in border border-outline-variant/20">
          {toastMessage}
        </div>
      )}
    </div>
  );
}
