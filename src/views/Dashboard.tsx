import React from 'react';
import { useAppStore } from '../store';

export default function Dashboard() {
  const { leads } = useAppStore();

  const stats = {
    total: leads.length,
    fechados: leads.filter(l => l.status === 'fechado').length,
    negociacao: leads.filter(l => l.status === 'negociacao' || l.status === 'pendente').length,
    recusados: leads.filter(l => l.status === 'recusado').length,
    novos: leads.filter(l => l.status === 'novo').length,
  };

  const conversionRate = stats.total > 0 ? Math.round((stats.fechados / stats.total) * 100) : 0;

  // Aggregate history across all leads
  const allHistory = leads.flatMap(lead => 
    lead.history.map(h => ({
      ...h,
      leadName: lead.name,
      leadId: lead.id
    }))
  ).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5);

  // Get pending follow-ups (today or past due)
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const pendingFollowUps = leads.filter(lead => {
    if (!lead.followUpDate || lead.status === 'fechado' || lead.status === 'recusado') return false;
    const followDate = new Date(lead.followUpDate);
    followDate.setHours(0, 0, 0, 0);
    return followDate.getTime() <= today.getTime();
  }).sort((a, b) => new Date(a.followUpDate!).getTime() - new Date(b.followUpDate!).getTime());

  const formatRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.round(diffMs / 60000);
    const diffHours = Math.round(diffMs / 3600000);
    const diffDays = Math.round(diffMs / 86400000);

    if (diffMins < 60) return `Há ${diffMins} min`;
    if (diffHours < 24) return `Há ${diffHours}h`;
    if (diffDays === 1) return 'Ontem';
    return `Há ${diffDays} dias`;
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header Section */}
      <header className="mb-10">
        <h2 className="text-4xl font-extrabold tracking-tight text-on-surface font-headline mb-2">Resumo Operacional</h2>
        <p className="text-on-surface-variant">Bem-vindo ao seu centro de inteligência de prospecção.</p>
      </header>

      {/* Stats Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {/* Total de Leads */}
        <div className="bg-surface-container-low p-6 rounded-xl relative overflow-hidden group hover:bg-surface-container transition-colors">
          <div className="flex justify-between items-start relative z-10">
            <div>
              <p className="text-sm font-medium text-on-surface-variant mb-1">Total de Leads</p>
              <h3 className="text-4xl font-extrabold text-primary font-headline">{stats.total}</h3>
            </div>
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <span className="material-symbols-outlined" data-icon="person">person</span>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs text-secondary-dim">
            <span className="material-symbols-outlined text-sm">trending_up</span>
            <span>+12% em relação a ontem</span>
          </div>
          <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-primary/5 rounded-full blur-3xl group-hover:bg-primary/10 transition-colors"></div>
        </div>

        {/* Fechados */}
        <div className="bg-surface-container-low p-6 rounded-xl relative overflow-hidden group hover:bg-surface-container transition-colors">
          <div className="flex justify-between items-start relative z-10">
            <div>
              <p className="text-sm font-medium text-on-surface-variant mb-1">Fechados</p>
              <h3 className="text-4xl font-extrabold text-secondary font-headline">{stats.fechados}</h3>
            </div>
            <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center text-secondary">
              <span className="material-symbols-outlined" data-icon="check_circle">check_circle</span>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs text-secondary">
            <span className="material-symbols-outlined text-sm">verified</span>
            <span>Meta mensal atingida</span>
          </div>
          <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-secondary/5 rounded-full blur-3xl group-hover:bg-secondary/10 transition-colors"></div>
        </div>

        {/* Em Negociação */}
        <div className="bg-surface-container-low p-6 rounded-xl relative overflow-hidden group hover:bg-surface-container transition-colors">
          <div className="flex justify-between items-start relative z-10">
            <div>
              <p className="text-sm font-medium text-on-surface-variant mb-1">Em Negociação</p>
              <h3 className="text-4xl font-extrabold text-orange-400 font-headline">{stats.negociacao}</h3>
            </div>
            <div className="w-12 h-12 rounded-full bg-orange-400/10 flex items-center justify-center text-orange-400">
              <span className="material-symbols-outlined" data-icon="schedule">schedule</span>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs text-on-surface-variant">
            <span className="material-symbols-outlined text-sm">pause_circle</span>
            <span>{stats.negociacao === 0 ? 'Nenhum lead pendente' : `${stats.negociacao} leads em andamento`}</span>
          </div>
          <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-orange-400/5 rounded-full blur-3xl group-hover:bg-orange-400/10 transition-colors"></div>
        </div>

        {/* Taxa de Conversão */}
        <div className="bg-surface-container-low p-6 rounded-xl relative overflow-hidden group hover:bg-surface-container transition-colors border border-tertiary/10">
          <div className="flex justify-between items-start relative z-10">
            <div>
              <p className="text-sm font-medium text-on-surface-variant mb-1">Taxa de Conversão</p>
              <h3 className="text-4xl font-extrabold text-tertiary font-headline">{conversionRate}%</h3>
            </div>
            <div className="w-12 h-12 rounded-full bg-tertiary/10 flex items-center justify-center text-tertiary">
              <span className="material-symbols-outlined" data-icon="insights" style={{ fontVariationSettings: "'FILL' 1" }}>insights</span>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs text-tertiary">
            <span className="material-symbols-outlined text-sm">stars</span>
            <span>Performance excepcional</span>
          </div>
          <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-tertiary/5 rounded-full blur-3xl group-hover:bg-tertiary/10 transition-colors"></div>
        </div>
      </div>

      {/* Secondary Content Section: Asymmetric Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Conversion Chart / Recent Activity (Large Panel) */}
        <div className="lg:col-span-8 space-y-8">
          <section className="bg-surface-container rounded-xl p-8 relative overflow-hidden">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h4 className="text-xl font-bold font-headline">Atividade de Conversão</h4>
                <p className="text-sm text-on-surface-variant">Fluxo de leads e fechamentos (Últimos 30 dias)</p>
              </div>
              <div className="flex bg-surface-container-highest p-1 rounded-lg">
                <button className="px-4 py-1.5 text-xs font-semibold bg-primary text-on-primary rounded-md">Semana</button>
                <button className="px-4 py-1.5 text-xs font-semibold text-on-surface-variant">Mês</button>
              </div>
            </div>
            <div className="h-64 flex items-end justify-between gap-2 px-2">
              {/* Simplified Visual Chart using Divs */}
              <div className="w-full bg-primary/20 rounded-t-lg h-1/4 relative group">
                <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-surface-bright text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">12</div>
              </div>
              <div className="w-full bg-primary/20 rounded-t-lg h-2/5"></div>
              <div className="w-full bg-primary/20 rounded-t-lg h-3/5"></div>
              <div className="w-full bg-primary/20 rounded-t-lg h-2/6"></div>
              <div className="w-full bg-primary/40 rounded-t-lg h-4/5"></div>
              <div className="w-full bg-primary/30 rounded-t-lg h-2/4"></div>
              <div className="w-full bg-primary/20 rounded-t-lg h-1/5"></div>
              <div className="w-full bg-primary/60 rounded-t-lg h-5/6"></div>
              <div className="w-full bg-primary/40 rounded-t-lg h-3/4"></div>
              <div className="w-full bg-primary/80 rounded-t-lg h-full border-t-2 border-primary"></div>
            </div>
            <div className="flex justify-between mt-4 text-[10px] text-on-surface-variant/60 font-medium px-1">
              <span>01 NOV</span>
              <span>08 NOV</span>
              <span>15 NOV</span>
              <span>22 NOV</span>
              <span>HOJE</span>
            </div>
          </section>

          {/* Recent Activity List */}
          <section className="bg-surface-container-low rounded-xl p-6">
            <h4 className="text-lg font-bold font-headline mb-6">Atividades Recentes</h4>
            <div className="space-y-6">
              {allHistory.length > 0 ? allHistory.map(history => (
                <div key={history.id} className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center text-on-surface-variant shrink-0 mt-1">
                    <span className="material-symbols-outlined text-[20px]">history</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-on-surface">
                      {history.leadName}: <span className="font-normal text-on-surface-variant">{history.action}</span>
                    </p>
                    <p className="text-xs text-on-surface-variant mt-1">{formatRelativeTime(history.date)}</p>
                  </div>
                </div>
              )) : (
                <div className="text-center py-8 text-on-surface-variant">
                  <span className="material-symbols-outlined text-4xl mb-2 opacity-50">history</span>
                  <p className="text-sm">Nenhuma atividade recente registrada.</p>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Side Intelligence Panel (Asymmetric small side) */}
        <div className="lg:col-span-4 space-y-8">
          {/* AI Insights Card */}
          <div className="bg-gradient-to-br from-tertiary-container/20 to-surface-container border border-tertiary/20 rounded-xl p-6 shadow-2xl">
            <div className="flex items-center gap-2 mb-4 text-tertiary">
              <span className="material-symbols-outlined" data-icon="psychology">psychology</span>
              <h4 className="font-bold text-sm uppercase tracking-widest font-headline">Insights de IA</h4>
            </div>
            <p className="text-sm leading-relaxed mb-6">
              Detectamos que leads do setor de <span className="font-bold text-tertiary">Tecnologia</span> têm 45% mais chance de conversão nas quartas-feiras.
            </p>
            <button className="w-full py-3 bg-surface-container-highest hover:bg-surface-bright transition-colors rounded-xl text-xs font-bold text-on-surface flex items-center justify-center gap-2">
              Ver Relatório Completo
              <span className="material-symbols-outlined text-xs">arrow_forward</span>
            </button>
          </div>

          {/* Next Actions Card */}
          <div className="bg-surface-container-low rounded-xl p-6 border border-outline-variant/10">
            <div className="flex items-center gap-2 mb-6">
              <span className="material-symbols-outlined text-error">notification_important</span>
              <h4 className="text-sm font-bold font-headline text-on-surface uppercase tracking-widest">Follow-ups Pendentes</h4>
            </div>
            <ul className="space-y-4">
              {pendingFollowUps.length > 0 ? pendingFollowUps.map(lead => (
                <li key={lead.id} className="flex gap-3 group cursor-pointer bg-surface-container-highest p-3 rounded-lg hover:bg-surface-bright transition-colors">
                  <div className="mt-1 w-2 h-2 rounded-full bg-error shadow-[0_0_8px_rgba(201,73,71,0.5)] shrink-0"></div>
                  <div>
                    <p className="text-sm font-semibold text-on-surface group-hover:text-primary transition-colors line-clamp-1">{lead.name}</p>
                    <p className="text-xs text-error font-medium mt-1">
                      {new Date(lead.followUpDate!).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                </li>
              )) : (
                <li className="text-center py-4 text-on-surface-variant text-sm">
                  Nenhum follow-up pendente para hoje.
                </li>
              )}
            </ul>
          </div>

          {/* Promo/Status Card */}
          <div className="relative rounded-xl overflow-hidden h-48 group">
            <img className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt="abstract 3d visualization" src="https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2070&auto=format&fit=crop" />
            <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest to-transparent flex flex-col justify-end p-6">
              <span className="text-[10px] font-bold text-primary mb-1 uppercase tracking-tighter">Novo Recurso</span>
              <h5 className="text-lg font-bold text-white leading-tight">Mapeamento Geográfico de Leads</h5>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
