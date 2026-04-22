import React, { useState, useEffect } from 'react';
import { AppProvider, useAppStore } from './store';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Dashboard from './views/Dashboard';
import Leads from './views/Leads';
import Pipeline from './views/Pipeline';
import CRM from './views/CRM';
import Categories from './views/Categories';
import Scripts from './views/Scripts';
import AIProspecting from './views/AIProspecting';
import Settings from './views/Settings';
import Login from './views/Login';

const MainContent = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const { settings, updateSettings, leads } = useAppStore();
  const { user, signOut } = useAuth();

  useEffect(() => {
    if (settings.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings.theme]);

  const searchResults = globalSearch.trim() === '' ? [] : leads.filter(lead => 
    lead.name.toLowerCase().includes(globalSearch.toLowerCase()) || 
    lead.whatsapp.includes(globalSearch) ||
    lead.instagram.toLowerCase().includes(globalSearch.toLowerCase())
  ).slice(0, 5);

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
    { id: 'leads', label: 'Leads', icon: 'group' },
    { id: 'pipeline', label: 'Em Prospecção', icon: 'rocket_launch' },
    { id: 'crm', label: 'CRM Clientes', icon: 'hub' },
    { id: 'categories', label: 'Categorias', icon: 'category' },
    { id: 'scripts', label: 'Scripts', icon: 'description' },
    { id: 'ai', label: 'Prospecção IA', icon: 'psychology' },
    { id: 'settings', label: 'Configurações', icon: 'settings' },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'leads': return <Leads onNavigate={setActiveTab} />;
      case 'pipeline': return <Pipeline />;
      case 'crm': return <CRM />;
      case 'categories': return <Categories />;
      case 'scripts': return <Scripts />;
      case 'ai': return <AIProspecting />;
      case 'settings': return <Settings />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen bg-surface text-on-surface font-body transition-colors duration-200">
      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* SideNavBar Shell */}
      <aside className={`fixed left-0 top-0 h-full flex flex-col p-4 bg-slate-950 w-64 border-r-0 z-50 transform ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 transition-transform duration-300 ease-in-out`}>
        <div className="mb-8 px-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-blue-400 font-headline">LeadFlow Pro</h1>
            <p className="text-xs text-on-surface-variant/60 font-medium">Prospecting Intelligence</p>
          </div>
          <button className="md:hidden text-slate-400" onClick={() => setIsMobileMenuOpen(false)}>
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        
        <nav className="flex-1 space-y-1 overflow-y-auto">
          {tabs.map(tab => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => { setActiveTab(tab.id); setIsMobileMenuOpen(false); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors duration-200 ${
                  isActive 
                    ? 'bg-slate-800 text-blue-400 font-semibold scale-[0.98]' 
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
                }`}
              >
                <span className="material-symbols-outlined">{tab.icon}</span>
                <span className="font-label">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-auto pt-4 border-t border-outline-variant/10">
          <button
            onClick={() => updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })}
            className="flex items-center gap-3 px-4 py-3 w-full text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 transition-colors duration-200 rounded-lg"
          >
            <span className="material-symbols-outlined">
              {settings.theme === 'dark' ? 'light_mode' : 'dark_mode'}
            </span>
            <span className="font-label">
              {settings.theme === 'dark' ? 'Modo Claro' : 'Modo Escuro'}
            </span>
          </button>
          <div className="flex items-center gap-3 px-4 py-4 mt-2">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
              {user?.email?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="overflow-hidden text-left flex-1">
              <p className="text-sm font-semibold truncate text-slate-200">{user?.email || 'Usuário'}</p>
              <button onClick={signOut} className="text-xs text-error hover:text-error/80 truncate">Sair da conta</button>
            </div>
          </div>
        </div>
      </aside>

      {/* TopNavBar Shell */}
      <header className="fixed top-0 md:ml-64 px-4 md:px-8 w-full md:w-[calc(100%-16rem)] h-16 flex justify-between items-center bg-slate-950/80 backdrop-blur-xl z-30">
        <div className="flex items-center gap-4 flex-1">
          <button className="md:hidden text-slate-400" onClick={() => setIsMobileMenuOpen(true)}>
            <span className="material-symbols-outlined">menu</span>
          </button>
          <div className="relative w-full max-w-md hidden sm:block">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm">search</span>
            <input 
              className="w-full bg-surface-container-highest border-none rounded-full py-2 pl-10 pr-4 text-sm focus:ring-1 focus:ring-primary/40 placeholder:text-on-surface-variant/50 text-on-surface outline-none" 
              placeholder="Pesquisar leads ou campanhas..." 
              type="text"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
            />
            {/* Search Dropdown */}
            {isSearchFocused && globalSearch.trim() !== '' && (
              <div className="absolute top-full left-0 w-full mt-2 bg-surface-container-low border border-outline-variant/20 rounded-xl shadow-2xl overflow-hidden z-50">
                {searchResults.length > 0 ? (
                  <div className="py-2">
                    {searchResults.map(lead => (
                      <div key={lead.id} className="px-4 py-3 hover:bg-surface-container-highest transition-colors flex items-center justify-between group">
                        <div>
                          <p className="text-sm font-bold text-on-surface">{lead.name}</p>
                          <p className="text-xs text-on-surface-variant">{lead.status.toUpperCase()}</p>
                        </div>
                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          {lead.whatsapp && (
                            <button onClick={() => window.open(`https://wa.me/${lead.whatsapp.replace(/\D/g, '')}`, '_blank')} className="p-1.5 bg-green-500/10 text-green-500 rounded-md hover:bg-green-500/20">
                              <span className="material-symbols-outlined text-[16px]">chat</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 text-center text-sm text-on-surface-variant">
                    Nenhum lead encontrado.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 md:gap-4">
          <div className="flex items-center gap-1 hidden sm:flex">
            <button className="hover:bg-slate-800 rounded-full p-2 text-on-surface-variant transition-colors">
              <span className="material-symbols-outlined">notifications</span>
            </button>
            <button className="hover:bg-slate-800 rounded-full p-2 text-on-surface-variant transition-colors">
              <span className="material-symbols-outlined">help</span>
            </button>
          </div>
          <button className="text-sm font-semibold text-slate-400 hover:text-on-surface px-3 hidden md:block">Suporte</button>
          <button 
            onClick={() => setActiveTab('leads')}
            className="bg-gradient-to-r from-primary to-primary-container text-on-primary-container font-bold px-4 md:px-6 py-2 rounded-xl text-sm transition-transform active:scale-95"
          >
            Novo Lead
          </button>
        </div>
      </header>

      {/* Main Canvas */}
      <main className="flex-1 md:ml-64 mt-16 p-4 md:p-8 h-[calc(100vh-4rem)] overflow-y-auto">
        {renderContent()}
      </main>

      {/* FAB for quick action */}
      <button 
        onClick={() => setActiveTab('leads')}
        className="fixed bottom-8 right-8 w-14 h-14 bg-primary rounded-full shadow-2xl flex items-center justify-center text-on-primary active:scale-90 transition-transform z-50"
      >
        <span className="material-symbols-outlined text-3xl" style={{ fontVariationSettings: "'wght' 600" }}>add</span>
      </button>
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

const AppContent = () => {
  const { session, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!session) {
    return <Login />;
  }

  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
};
