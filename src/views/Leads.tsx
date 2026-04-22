import React, { useState } from 'react';
import { useAppStore } from '../store';
import { Plus, Search, Filter, Instagram, MessageCircle, MoreVertical, Edit, Trash2, Clock, X, Download, FastForward } from 'lucide-react';
import { Lead, Status } from '../types';

export default function Leads({ onNavigate }: { onNavigate?: (tab: string) => void }) {
  const { leads, categories, addLead, updateLead, deleteLead, addHistory, customFields } = useAppStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [searchWhatsapp, setSearchWhatsapp] = useState('');
  const [filterStatus, setFilterStatus] = useState<Status | 'todos'>('todos');
  const [filterCategory, setFilterCategory] = useState<string>('todos');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [leadToDelete, setLeadToDelete] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    instagram: '',
    whatsapp: '',
    categoryId: '',
    notes: '',
    status: 'novo' as Status,
    followUpDate: '',
    customData: {} as Record<string, string>
  });

  const visibleLeads = leads.filter(l => l.status === 'novo' || l.status === 'negociacao');

  const filteredLeads = visibleLeads.filter(lead => {
    const matchesSearch = lead.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesWhatsapp = lead.whatsapp.includes(searchWhatsapp);
    const matchesStatus = filterStatus === 'todos' || lead.status === filterStatus;
    const matchesCategory = filterCategory === 'todos' || lead.categoryId === filterCategory;
    return matchesSearch && matchesWhatsapp && matchesStatus && matchesCategory;
  });

  const getStatusColor = (status: Status) => {
    switch (status) {
      case 'fechado': return 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-400';
      case 'negociacao': return 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-400';
      case 'pendente': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-400';
      case 'recusado': return 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-400';
      case 'novo': return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  const getStatusLabel = (status: Status) => {
    switch (status) {
      case 'fechado': return 'Fechado';
      case 'negociacao': return 'Em Negociação';
      case 'pendente': return 'Pendente (Prospecção)';
      case 'recusado': return 'Não Quis';
      case 'novo': return 'Novo Contato';
    }
  };

  const calculateLeadScore = (lead: Lead) => {
    let score = 0;
    if (lead.whatsapp) score += 20;
    if (lead.instagram) score += 10;
    if (lead.notes && lead.notes.length > 10) score += 10;
    if (lead.customData && Object.keys(lead.customData).length > 0) score += 10;
    if (lead.followUpDate) score += 10;
    if (lead.status === 'negociacao') score += 40;
    if (lead.status === 'pendente') score += 20;
    return Math.min(score, 100);
  };

  const handleOpenModal = (lead?: Lead) => {
    if (lead) {
      setEditingLead(lead);
      setFormData({
        name: lead.name,
        instagram: lead.instagram,
        whatsapp: lead.whatsapp,
        categoryId: lead.categoryId,
        notes: lead.notes,
        status: lead.status,
        followUpDate: lead.followUpDate || '',
        customData: lead.customData || {}
      });
    } else {
      setEditingLead(null);
      setFormData({
        name: '',
        instagram: '',
        whatsapp: '',
        categoryId: categories[0]?.id || '',
        notes: '',
        status: 'novo',
        followUpDate: '',
        customData: {}
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    let formattedInstagram = formData.instagram.trim();
    if (formattedInstagram && !formattedInstagram.startsWith('http')) {
      if (formattedInstagram.includes('instagram.com')) {
        formattedInstagram = `https://${formattedInstagram}`;
      } else {
        formattedInstagram = `https://instagram.com/${formattedInstagram}`;
      }
    }

    const dataToSave = { ...formData, instagram: formattedInstagram };

    if (editingLead) {
      updateLead(editingLead.id, dataToSave);
      if (editingLead.status !== dataToSave.status) {
        addHistory(editingLead.id, `Status alterado de "${getStatusLabel(editingLead.status)}" para "${getStatusLabel(dataToSave.status)}"`);
      } else {
        addHistory(editingLead.id, 'Informações do lead atualizadas');
      }
    } else {
      addLead(dataToSave);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    setLeadToDelete(id);
  };

  const statusFlow: Status[] = ['novo', 'pendente', 'negociacao', 'fechado'];

  const handleSetStatus = (lead: Lead, newStatus: Status) => {
    if (lead.status === newStatus) return;
    updateLead(lead.id, { ...lead, status: newStatus });
    addHistory(lead.id, `Status alterado para "${getStatusLabel(newStatus)}"`);
    showToast(`Status atualizado para ${getStatusLabel(newStatus)}`);
  };

  const handleAdvanceStatus = (lead: Lead) => {
    const currentIndex = statusFlow.indexOf(lead.status);
    if (currentIndex >= 0 && currentIndex < statusFlow.length - 1) {
      const nextStatus = statusFlow[currentIndex + 1];
      handleSetStatus(lead, nextStatus);
    }
  };

  const handleProspect = (lead: Lead) => {
    const url = `https://wa.me/${lead.whatsapp.replace(/\D/g, '')}`;
    window.open(url, '_blank');
    updateLead(lead.id, { ...lead, status: 'pendente' });
    addHistory(lead.id, 'Contato iniciado (Prospecção manual) - Movido para Pendente');
    showToast('Lead movido para a aba de Prospecção!');
  };

  const stats = {
    total: visibleLeads.length,
    novo: visibleLeads.filter(l => l.status === 'novo').length,
    negociacao: visibleLeads.filter(l => l.status === 'negociacao').length,
  };

  const handleExportCSV = () => {
    if (filteredLeads.length === 0) {
      showToast('Nenhum lead para exportar.');
      return;
    }

    const headers = ['Nome', 'Categoria', 'Status', 'WhatsApp', 'Instagram', 'Data de Criação', 'Notas', ...(customFields?.map(f => f.name) || [])];

    const csvRows = filteredLeads.map(lead => {
      const category = categories.find(c => c.id === lead.categoryId)?.name || 'Sem Categoria';
      const status = getStatusLabel(lead.status);
      const date = new Date(lead.createdAt).toLocaleDateString('pt-BR');

      const escapeCSV = (str: string) => `"${(str || '').replace(/"/g, '""')}"`;

      const baseRow = [
        escapeCSV(lead.name),
        escapeCSV(category),
        escapeCSV(status),
        escapeCSV(lead.whatsapp),
        escapeCSV(lead.instagram),
        escapeCSV(date),
        escapeCSV(lead.notes)
      ];

      const customRow = customFields?.map(f => escapeCSV(lead.customData?.[f.id] || '')) || [];

      return [...baseRow, ...customRow].join(',');
    });

    const csvContent = [headers.join(','), ...csvRows].join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `leads_export_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Leads exportados com sucesso!');
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Summary Stats Bento-Style */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="bg-surface-container-low p-6 rounded-xl border-none flex flex-col gap-2 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <span className="material-symbols-outlined text-6xl" data-icon="list_alt">list_alt</span>
          </div>
          <span className="text-on-surface-variant text-sm font-medium">Total na Fila</span>
          <span className="text-4xl font-headline font-extrabold text-on-surface">{stats.total}</span>
          <div className="h-1 w-12 bg-primary rounded-full mt-2"></div>
        </div>
        <div className="bg-surface-container-low p-6 rounded-xl border-none flex flex-col gap-2 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <span className="material-symbols-outlined text-6xl" data-icon="fiber_new">fiber_new</span>
          </div>
          <span className="text-on-surface-variant text-sm font-medium">Novos</span>
          <span className="text-4xl font-headline font-extrabold text-on-surface">{stats.novo}</span>
          <div className="h-1 w-12 bg-secondary rounded-full mt-2"></div>
        </div>
        <div className="bg-surface-container-low p-6 rounded-xl border-none flex flex-col gap-2 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <span className="material-symbols-outlined text-6xl" data-icon="handshake">handshake</span>
          </div>
          <span className="text-on-surface-variant text-sm font-medium">Em Negociação</span>
          <span className="text-4xl font-headline font-extrabold text-on-surface">{stats.negociacao}</span>
          <div className="h-1 w-12 bg-tertiary rounded-full mt-2"></div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col lg:flex-row items-center justify-between gap-4 mb-8 bg-surface-container-low p-4 rounded-3xl border border-outline-variant/10 shadow-sm">
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          <div className="relative flex-1 min-w-[200px]">
             <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">search</span>
             <input
                type="text"
                placeholder="Buscar por nome..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-surface-container-highest border border-outline-variant/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary text-on-surface text-sm transition-all"
              />
          </div>
          <div className="relative flex-1 min-w-[200px]">
             <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">call</span>
             <input
                type="text"
                placeholder="Buscar por WhatsApp..."
                value={searchWhatsapp}
                onChange={(e) => setSearchWhatsapp(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-surface-container-highest border border-outline-variant/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary text-on-surface text-sm transition-all"
              />
          </div>
          <div className="relative flex-1 min-w-[160px]">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="w-full appearance-none bg-surface-container-highest border border-outline-variant/20 text-on-surface text-sm py-3 pl-4 pr-10 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary cursor-pointer transition-all"
            >
              <option value="todos">Todos os Status</option>
              <option value="novo">Novo Contato</option>
              <option value="negociacao">Em Negociação</option>
            </select>
            <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant">expand_more</span>
          </div>
          <div className="relative flex-1 min-w-[160px]">
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="w-full appearance-none bg-surface-container-highest border border-outline-variant/20 text-on-surface text-sm py-3 pl-4 pr-10 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary cursor-pointer transition-all"
            >
              <option value="todos">Todas as Categorias</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant">expand_more</span>
          </div>
        </div>
        <div className="flex items-center gap-3 w-full lg:w-auto">
          <button
            onClick={handleExportCSV}
            className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-surface-container-highest text-on-surface text-sm font-bold rounded-xl hover:bg-surface-bright transition-all border border-outline-variant/10"
          >
            <span className="material-symbols-outlined text-[20px]" data-icon="download">download</span>
            Exportar
          </button>
          <button
            onClick={() => handleOpenModal()}
            className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-primary text-on-primary text-sm font-bold rounded-xl shadow-lg shadow-primary/20 hover:bg-primary-dim transition-all"
          >
            <span className="material-symbols-outlined text-[20px]" data-icon="add">add</span>
            Novo Lead
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredLeads.map(lead => {
          const category = categories.find(c => c.id === lead.categoryId);
          return (
            <div key={lead.id} className="bg-surface-container rounded-2xl border border-outline-variant/10 shadow-sm hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-1 transition-all p-6 flex flex-col group">
              <div className="flex justify-between items-start mb-5">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary-container/30 flex items-center justify-center text-primary font-bold text-lg font-headline relative">
                    {lead.name.charAt(0).toUpperCase()}
                    {calculateLeadScore(lead) >= 80 && (
                      <div className="absolute -top-1 -right-1 bg-tertiary text-on-primary rounded-full w-4 h-4 flex items-center justify-center shadow-lg">
                        <span className="material-symbols-outlined text-[10px]">local_fire_department</span>
                      </div>
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-on-surface font-headline leading-tight">{lead.name}</h3>
                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                      <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider ${getStatusColor(lead.status)}`}>
                        {getStatusLabel(lead.status)}
                      </span>
                      {category && (
                        <span 
                          className="text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider"
                          style={{ backgroundColor: `${category.color}15`, color: category.color, border: `1px solid ${category.color}30` }}
                        >
                          {category.name}
                        </span>
                      )}
                      <span className="text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider bg-surface-container-highest text-on-surface-variant flex items-center gap-1">
                        <span className="material-symbols-outlined text-[12px] text-tertiary">speed</span>
                        Score: {calculateLeadScore(lead)}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handleOpenModal(lead)} className="p-2 text-on-surface-variant hover:text-primary hover:bg-primary/10 rounded-lg transition-colors">
                    <span className="material-symbols-outlined text-[20px]">edit</span>
                  </button>
                  <button onClick={() => handleDelete(lead.id)} className="p-2 text-on-surface-variant hover:text-error hover:bg-error/10 rounded-lg transition-colors">
                    <span className="material-symbols-outlined text-[20px]">delete</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mb-5">
                {lead.instagram && (
                  <a href={lead.instagram.startsWith('http') ? lead.instagram : `https://instagram.com/${lead.instagram}`} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-xs font-bold text-pink-600 hover:text-pink-700 bg-pink-50 dark:bg-pink-900/20 px-3 py-2 rounded-xl transition-colors border border-pink-200 dark:border-pink-900/30">
                    <span className="material-symbols-outlined text-[16px]">photo_camera</span>
                    <span>Instagram</span>
                  </a>
                )}
                {lead.whatsapp && (
                  <a href={`https://wa.me/${lead.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-xs font-bold text-green-600 hover:text-green-700 bg-green-50 dark:bg-green-900/20 px-3 py-2 rounded-xl transition-colors border border-green-200 dark:border-green-900/30">
                    <span className="material-symbols-outlined text-[16px]">chat</span>
                    <span>WhatsApp</span>
                  </a>
                )}
              </div>

              {lead.followUpDate && (
                <div className="flex items-center gap-2 text-xs font-bold text-amber-600 dark:text-amber-500 mb-5 bg-amber-50 dark:bg-amber-900/10 px-3 py-2 rounded-xl border border-amber-200 dark:border-amber-900/30">
                  <span className="material-symbols-outlined text-[16px]">event</span>
                  <span>Follow-up: {new Date(lead.followUpDate).toLocaleDateString('pt-BR')}</span>
                </div>
              )}

              {customFields && customFields.length > 0 && Object.keys(lead.customData || {}).length > 0 && (
                <div className="mb-5 space-y-2 bg-surface-container-highest p-4 rounded-xl border border-outline-variant/10">
                  {customFields.map(field => {
                    const val = lead.customData?.[field.id];
                    if (!val) return null;
                    return (
                      <div key={field.id} className="flex justify-between items-center text-xs">
                        <span className="text-on-surface-variant font-medium">{field.name}:</span>
                        <span className="font-bold text-right text-on-surface">{field.type === 'date' ? new Date(val).toLocaleDateString('pt-BR') : val}</span>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="mt-auto pt-5 border-t border-outline-variant/10 flex flex-col gap-4">
                {/* Visual Progress Bar */}
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between text-[10px] text-on-surface-variant font-bold uppercase tracking-wider px-1">
                    <span>Jornada do Lead</span>
                    <span>{lead.status === 'recusado' ? '0%' : `${Math.round(((statusFlow.indexOf(lead.status) + 1) / statusFlow.length) * 100)}%`}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {statusFlow.map((s, idx) => {
                      const currentIndex = statusFlow.indexOf(lead.status);
                      const isRecusado = lead.status === 'recusado';
                      const isActive = !isRecusado && currentIndex >= idx;
                      
                      let colorClass = 'bg-surface-container-highest';
                      if (isRecusado) {
                        colorClass = 'bg-error/20';
                      } else if (isActive) {
                        if (s === 'novo') colorClass = 'bg-primary/40';
                        if (s === 'pendente') colorClass = 'bg-secondary/60';
                        if (s === 'negociacao') colorClass = 'bg-tertiary/80';
                        if (s === 'fechado') colorClass = 'bg-green-500';
                      }

                      return (
                        <div
                          key={s}
                          onClick={() => handleSetStatus(lead, s)}
                          className={`h-2.5 flex-1 rounded-full cursor-pointer transition-all duration-300 hover:opacity-80 ${colorClass} ${isActive ? 'shadow-sm' : ''}`}
                          title={`Mudar para: ${getStatusLabel(s)}`}
                        />
                      );
                    })}
                  </div>
                </div>

                <div className="flex gap-3 mt-2">
                  <button
                    onClick={() => handleProspect(lead)}
                    className="flex-1 flex items-center justify-center gap-2 bg-primary/10 hover:bg-primary/20 text-primary py-2.5 rounded-xl transition-colors font-bold text-xs"
                  >
                    <span className="material-symbols-outlined text-[18px]">forum</span>
                    <span>Prospectar</span>
                  </button>
                  
                  {statusFlow.indexOf(lead.status) >= 0 && statusFlow.indexOf(lead.status) < statusFlow.length - 1 && (
                    <button
                      onClick={() => handleAdvanceStatus(lead)}
                      className="flex-1 flex items-center justify-center gap-2 bg-secondary/10 hover:bg-secondary/20 text-secondary py-2.5 rounded-xl transition-colors font-bold text-xs"
                      title="Avançar para o próximo status"
                    >
                      <span className="material-symbols-outlined text-[18px]">fast_forward</span>
                      <span>Avançar</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        {filteredLeads.length === 0 && (
          <div className="col-span-full flex-1 flex flex-col items-center justify-center min-h-[400px] bg-surface-container-low rounded-3xl border-none relative overflow-hidden">
            {/* Background Decoration */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/5 blur-[120px] rounded-full pointer-events-none"></div>
            <div className="relative z-10 flex flex-col items-center text-center max-w-sm px-6">
              <div className="w-24 h-24 bg-surface-container-highest rounded-full flex items-center justify-center mb-6 shadow-inner">
                <span className="material-symbols-outlined text-5xl text-on-surface-variant" data-icon="search_off" style={{ fontVariationSettings: "'FILL' 0" }}>search_off</span>
              </div>
              <h3 className="text-2xl font-headline font-bold text-on-surface mb-3">Nenhum lead encontrado</h3>
              <p className="text-on-surface-variant text-sm leading-relaxed mb-8">
                Não encontramos nenhum registro com os filtros aplicados. Tente ajustar sua busca ou adicione um novo lead à sua lista.
              </p>
              <button 
                onClick={() => {
                  setSearchTerm('');
                  setFilterStatus('todos');
                  setFilterCategory('todos');
                }}
                className="flex items-center gap-2 px-6 py-3 bg-surface-bright text-on-surface text-sm font-bold rounded-xl hover:bg-slate-700 transition-colors shadow-lg shadow-black/20"
              >
                Limpar todos os filtros
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-surface-container-low rounded-3xl w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border border-outline-variant/20">
            <div className="flex justify-between items-center p-6 border-b border-outline-variant/10 bg-surface-container-lowest">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-primary-container/30 flex items-center justify-center">
                  <span className="material-symbols-outlined text-primary text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>{editingLead ? 'edit_document' : 'person_add'}</span>
                </div>
                <div>
                  <h3 className="text-xl font-bold font-headline text-on-surface">{editingLead ? 'Editar Lead' : 'Novo Lead'}</h3>
                  <p className="text-sm text-on-surface-variant">{editingLead ? 'Atualize as informações do lead' : 'Preencha os dados do novo contato'}</p>
                </div>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-on-surface-variant hover:text-on-surface transition-colors p-2 rounded-full hover:bg-surface-container">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto flex flex-col md:flex-row bg-surface-container-lowest">
              <form id="lead-form" onSubmit={handleSave} className="p-6 flex-1 space-y-8">
                {/* Basic Info */}
                <div>
                  <h4 className="text-xs font-bold text-primary mb-4 uppercase tracking-wider flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px]">person</span>
                    Informações Principais
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold mb-1.5 text-on-surface-variant uppercase tracking-wider">Nome do Lead</label>
                      <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-4 py-3 bg-surface-container-highest border border-outline-variant/20 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none text-on-surface transition-all" placeholder="Ex: João Silva" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1.5 text-on-surface-variant uppercase tracking-wider">WhatsApp</label>
                      <input required type="text" value={formData.whatsapp} onChange={e => setFormData({...formData, whatsapp: e.target.value})} className="w-full px-4 py-3 bg-surface-container-highest border border-outline-variant/20 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none text-on-surface transition-all" placeholder="(00) 00000-0000" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1.5 text-on-surface-variant uppercase tracking-wider">Instagram</label>
                      <input type="text" value={formData.instagram} onChange={e => setFormData({...formData, instagram: e.target.value})} className="w-full px-4 py-3 bg-surface-container-highest border border-outline-variant/20 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none text-on-surface transition-all" placeholder="@usuario ou link" />
                    </div>
                  </div>
                </div>

                {/* Status & Organization */}
                <div>
                  <h4 className="text-xs font-bold text-secondary mb-4 uppercase tracking-wider flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px]">category</span>
                    Organização
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-bold mb-1.5 text-on-surface-variant uppercase tracking-wider">Categoria</label>
                      <div className="relative">
                        <select required value={formData.categoryId} onChange={e => setFormData({...formData, categoryId: e.target.value})} className="w-full px-4 py-3 bg-surface-container-highest border border-outline-variant/20 rounded-xl focus:ring-2 focus:ring-secondary focus:border-secondary outline-none text-on-surface transition-all appearance-none">
                          <option value="" disabled>Selecione...</option>
                          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                        <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant">expand_more</span>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1.5 text-on-surface-variant uppercase tracking-wider">Status</label>
                      <div className="relative">
                        <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value as Status})} className="w-full px-4 py-3 bg-surface-container-highest border border-outline-variant/20 rounded-xl focus:ring-2 focus:ring-secondary focus:border-secondary outline-none text-on-surface transition-all appearance-none">
                          <option value="novo">Novo Contato</option>
                          <option value="pendente">Pendente (Prospecção)</option>
                          <option value="negociacao">Em Negociação</option>
                          <option value="fechado">Fechado</option>
                          <option value="recusado">Não Quis</option>
                        </select>
                        <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant">expand_more</span>
                      </div>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold mb-1.5 text-on-surface-variant uppercase tracking-wider">Data de Follow-up</label>
                      <input type="date" value={formData.followUpDate} onChange={e => setFormData({...formData, followUpDate: e.target.value})} className="w-full px-4 py-3 bg-surface-container-highest border border-outline-variant/20 rounded-xl focus:ring-2 focus:ring-secondary focus:border-secondary outline-none text-on-surface transition-all" />
                    </div>
                  </div>
                </div>

                {/* Custom Fields */}
                {customFields && customFields.length > 0 && (
                  <div>
                    <h4 className="text-xs font-bold text-tertiary mb-4 uppercase tracking-wider flex items-center gap-2">
                      <span className="material-symbols-outlined text-[16px]">list_alt</span>
                      Campos Personalizados
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {customFields.map(field => (
                        <div key={field.id} className={field.type === 'text' ? 'md:col-span-2' : ''}>
                          <label className="block text-xs font-bold mb-1.5 text-on-surface-variant uppercase tracking-wider">{field.name}</label>
                          <input 
                            type={field.type} 
                            value={formData.customData[field.id] || ''} 
                            onChange={e => setFormData({
                              ...formData, 
                              customData: { ...formData.customData, [field.id]: e.target.value }
                            })} 
                            className="w-full px-4 py-3 bg-surface-container-highest border border-outline-variant/20 rounded-xl focus:ring-2 focus:ring-tertiary focus:border-tertiary outline-none text-on-surface transition-all" 
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Notes */}
                <div>
                  <h4 className="text-xs font-bold text-on-surface mb-4 uppercase tracking-wider flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px]">notes</span>
                    Anotações
                  </h4>
                  <textarea rows={4} value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} className="w-full px-4 py-3 bg-surface-container-highest border border-outline-variant/20 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none text-on-surface transition-all resize-none" placeholder="Adicione observações importantes sobre este lead..."></textarea>
                </div>
              </form>

              {/* History Sidebar */}
              {editingLead && (
                <div className="w-full md:w-80 bg-surface-container-low border-t md:border-t-0 md:border-l border-outline-variant/10 p-6 flex flex-col">
                  <h4 className="text-xs font-bold text-on-surface mb-6 uppercase tracking-wider flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px]">history</span>
                    Histórico de Ações
                  </h4>
                  
                  <div className="flex-1 overflow-y-auto pr-2 space-y-4">
                    {editingLead.history && editingLead.history.length > 0 ? (
                      [...editingLead.history].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((entry, idx) => (
                        <div key={entry.id} className="relative pl-5 border-l-2 border-primary/30 pb-5 last:pb-0">
                          <div className="absolute w-3 h-3 bg-primary rounded-full -left-[7px] top-1 ring-4 ring-surface-container-low"></div>
                          <div className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1.5">
                            {new Date(entry.date).toLocaleString('pt-BR')}
                          </div>
                          <div className="text-sm text-on-surface leading-relaxed bg-surface-container-highest p-3 rounded-xl border border-outline-variant/5">
                            {entry.action}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-10 text-on-surface-variant flex flex-col items-center">
                        <span className="material-symbols-outlined text-5xl mb-3 opacity-20">history_toggle_off</span>
                        <p className="text-sm">Nenhum histórico registrado.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="p-6 border-t border-outline-variant/10 bg-surface-container-lowest flex justify-end gap-3">
              <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-3 text-on-surface-variant hover:bg-surface-container rounded-xl font-bold transition-colors">Cancelar</button>
              <button type="submit" form="lead-form" className="px-6 py-3 bg-primary hover:bg-primary-dim text-on-primary rounded-xl font-bold transition-colors shadow-lg shadow-primary/20 flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">save</span>
                Salvar Alterações
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {leadToDelete && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-surface-container-low rounded-2xl w-full max-w-sm shadow-xl overflow-hidden p-6 text-center">
            <h3 className="text-lg font-bold mb-2 font-headline">Confirmar Exclusão</h3>
            <p className="text-on-surface-variant mb-6">Tem certeza que deseja excluir este lead? Esta ação não pode ser desfeita.</p>
            <div className="flex justify-center gap-3">
              <button onClick={() => setLeadToDelete(null)} className="px-4 py-2 text-on-surface-variant hover:bg-surface-container rounded-lg transition-colors">Cancelar</button>
              <button onClick={() => { deleteLead(leadToDelete); setLeadToDelete(null); }} className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors">Excluir</button>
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
