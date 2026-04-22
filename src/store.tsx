import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { AppState, Lead, Category, Script, AppSettings, CustomField } from './types';
import { supabase } from './lib/supabase';
import { useAuth } from './contexts/AuthContext';

interface AppContextType extends AppState {
  addLead: (lead: Omit<Lead, 'id' | 'createdAt' | 'history' | 'statusUpdatedAt'>) => void;
  updateLead: (id: string, lead: Partial<Lead>) => void;
  deleteLead: (id: string) => void;
  addHistory: (leadId: string, action: string) => void;
  addCategory: (category: Omit<Category, 'id'>) => void;
  updateCategory: (id: string, category: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  addScript: (script: Omit<Script, 'id'>) => void;
  updateScript: (id: string, script: Partial<Script>) => void;
  deleteScript: (id: string) => void;
  updateSettings: (settings: Partial<AppSettings>) => void;
  importData: (data: AppState) => void;
  addCustomField: (field: Omit<CustomField, 'id'>) => void;
  deleteCustomField: (id: string) => void;
}

const defaultState: AppState = {
  leads: [],
  categories: [
    { id: '1', name: 'Influencer', color: '#8b5cf6' },
    { id: '2', name: 'Comércio Local', color: '#3b82f6' },
  ],
  scripts: [
    { id: '1', title: 'Abordagem Inicial', content: 'Olá {nome}, vi seu perfil no Instagram e gostei muito do seu trabalho! Acredito que podemos ajudar a escalar seus resultados com nosso serviço. Teria interesse em bater um papo rápido?' }
  ],
  settings: {
    anthropicKey: '',
    geminiKey: process.env.GEMINI_API_KEY || '',
    theme: 'dark',
  },
  customFields: []
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => {
    // We can't use user.id here synchronously because it's in a hook, 
    // but we'll rely on the useEffect to fetch the correct state from Supabase.
    // For now, we return defaultState to avoid flashing wrong local data.
    return defaultState;
  });
  
  const { user } = useAuth();
  const isInitialLoad = useRef(true);

  // Fetch initial state from Supabase
  useEffect(() => {
    const fetchSupabaseState = async () => {
      if (!supabase || !user) return;
      try {
        const { data, error } = await supabase
          .from('app_state')
          .select('data')
          .eq('user_id', user.id)
          .single();
          
        if (error && error.code !== 'PGRST116') {
          console.error('Error fetching from Supabase:', error);
          return;
        }
        
        if (data && data.data && Object.keys(data.data).length > 0) {
          setState(prev => ({ ...defaultState, ...data.data, customFields: data.data.customFields || [] }));
        }
      } catch (err) {
        console.error('Supabase fetch error:', err);
      }
    };
    
    fetchSupabaseState();
  }, [user]);

  // Sync state to local storage and Supabase
  useEffect(() => {
    localStorage.setItem(`leadflow_state_${user?.id || 'guest'}`, JSON.stringify(state));
    
    if (state.settings.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    // Sync to Supabase (debounce could be added here for performance)
    const syncToSupabase = async () => {
      if (!supabase || !user || isInitialLoad.current) {
        isInitialLoad.current = false;
        return;
      }
      try {
        // First try to update
        const { error: updateError } = await supabase
          .from('app_state')
          .update({ data: state, updated_at: new Date().toISOString() })
          .eq('user_id', user.id);
          
        // If no rows updated (might not exist yet), try to insert
        // Note: RLS policies must allow this
        if (updateError) {
          console.error('Supabase update error:', updateError);
        } else {
          // Check if we need to insert (upsert behavior)
          const { data } = await supabase.from('app_state').select('id').eq('user_id', user.id).single();
          if (!data) {
             await supabase.from('app_state').insert({ user_id: user.id, data: state });
          }
        }
      } catch (err) {
        console.error('Supabase sync error:', err);
      }
    };

    syncToSupabase();
  }, [state, user]);

  // Auto-delete 'recusado' leads after 24 hours
  useEffect(() => {
    const checkAndDeleteLeads = () => {
      setState(prev => {
        const now = new Date().getTime();
        const twentyFourHours = 24 * 60 * 60 * 1000;
        
        const leadsToKeep = prev.leads.filter(lead => {
          if (lead.status === 'recusado') {
            const statusTime = new Date(lead.statusUpdatedAt || lead.createdAt).getTime();
            if (now - statusTime >= twentyFourHours) {
              return false; // Delete lead
            }
          }
          return true;
        });

        if (leadsToKeep.length !== prev.leads.length) {
          return { ...prev, leads: leadsToKeep };
        }
        return prev;
      });
    };

    // Check immediately on mount
    checkAndDeleteLeads();

    // Then check every minute
    const interval = setInterval(checkAndDeleteLeads, 60000);
    return () => clearInterval(interval);
  }, []);

  const updateState = (updates: Partial<AppState>) => {
    setState(prev => ({ ...prev, ...updates }));
  };

  const addLead = (lead: Omit<Lead, 'id' | 'createdAt' | 'history' | 'statusUpdatedAt'>) => {
    const now = new Date().toISOString();
    const newLead: Lead = {
      ...lead,
      id: crypto.randomUUID(),
      createdAt: now,
      statusUpdatedAt: now,
      history: [{ id: crypto.randomUUID(), date: now, action: 'Lead cadastrado' }]
    };
    setState(prev => ({ ...prev, leads: [...prev.leads, newLead] }));
  };

  const updateLead = (id: string, updates: Partial<Lead>) => {
    setState(prev => ({
      ...prev,
      leads: prev.leads.map(l => {
        if (l.id === id) {
          const statusUpdatedAt = (updates.status && updates.status !== l.status) 
            ? new Date().toISOString() 
            : l.statusUpdatedAt;
          return { ...l, ...updates, statusUpdatedAt };
        }
        return l;
      })
    }));
  };

  const deleteLead = (id: string) => {
    setState(prev => ({ ...prev, leads: prev.leads.filter(l => l.id !== id) }));
  };

  const addHistory = (leadId: string, action: string) => {
    setState(prev => ({
      ...prev,
      leads: prev.leads.map(l => {
        if (l.id === leadId) {
          return {
            ...l,
            history: [{ id: crypto.randomUUID(), date: new Date().toISOString(), action }, ...l.history]
          };
        }
        return l;
      })
    }));
  };

  const addCategory = (category: Omit<Category, 'id'>) => {
    setState(prev => ({ ...prev, categories: [...prev.categories, { ...category, id: crypto.randomUUID() }] }));
  };

  const updateCategory = (id: string, updates: Partial<Category>) => {
    setState(prev => ({ ...prev, categories: prev.categories.map(c => c.id === id ? { ...c, ...updates } : c) }));
  };

  const deleteCategory = (id: string) => {
    setState(prev => ({ ...prev, categories: prev.categories.filter(c => c.id !== id) }));
  };

  const addScript = (script: Omit<Script, 'id'>) => {
    setState(prev => ({ ...prev, scripts: [...prev.scripts, { ...script, id: crypto.randomUUID() }] }));
  };

  const updateScript = (id: string, updates: Partial<Script>) => {
    setState(prev => ({ ...prev, scripts: prev.scripts.map(s => s.id === id ? { ...s, ...updates } : s) }));
  };

  const deleteScript = (id: string) => {
    setState(prev => ({ ...prev, scripts: prev.scripts.filter(s => s.id !== id) }));
  };

  const updateSettings = (settings: Partial<AppSettings>) => {
    setState(prev => ({ ...prev, settings: { ...prev.settings, ...settings } }));
  };

  const importData = (data: AppState) => {
    setState({ ...defaultState, ...data, customFields: data.customFields || [] });
  };

  const addCustomField = (field: Omit<CustomField, 'id'>) => {
    setState(prev => ({ ...prev, customFields: [...(prev.customFields || []), { ...field, id: crypto.randomUUID() }] }));
  };

  const deleteCustomField = (id: string) => {
    setState(prev => ({ ...prev, customFields: (prev.customFields || []).filter(f => f.id !== id) }));
  };

  return (
    <AppContext.Provider value={{
      ...state,
      addLead, updateLead, deleteLead, addHistory,
      addCategory, updateCategory, deleteCategory,
      addScript, updateScript, deleteScript,
      updateSettings, importData,
      addCustomField, deleteCustomField
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppStore = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppStore must be used within AppProvider');
  return context;
};
