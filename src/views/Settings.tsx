import React, { useState } from 'react';
import { useAppStore } from '../store';

export default function Settings() {
  const { settings, updateSettings, importData, customFields, addCustomField, deleteCustomField } = useAppStore();
  const [anthropicKey, setAnthropicKey] = useState(settings.anthropicKey);
  const [geminiKey, setGeminiKey] = useState(settings.geminiKey);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  
  const [newFieldName, setNewFieldName] = useState('');
  const [newFieldType, setNewFieldType] = useState<'text' | 'number' | 'date'>('text');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSaveKeys = () => {
    updateSettings({ anthropicKey, geminiKey });
    showToast('Chaves salvas com sucesso!');
  };

  const handleAddCustomField = () => {
    if (!newFieldName.trim()) return;
    addCustomField({ name: newFieldName.trim(), type: newFieldType });
    setNewFieldName('');
    setNewFieldType('text');
    showToast('Campo personalizado adicionado!');
  };

  const handleExport = () => {
    const data = localStorage.getItem('leadflow_state');
    if (!data) return;
    
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leadflow_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const parsed = JSON.parse(content);
        if (parsed.leads && parsed.categories) {
          importData(parsed);
          showToast('Dados importados com sucesso!');
        } else {
          showToast('Arquivo inválido.');
        }
      } catch (err) {
        showToast('Erro ao ler arquivo.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Page Header */}
      <div className="mb-10">
        <h2 className="text-4xl font-extrabold tracking-tight text-on-surface mb-2 font-headline">Configurações</h2>
        <p className="text-on-surface-variant max-w-lg">Personalize sua experiência, gerencie campos customizados e faça backup dos seus dados.</p>
      </div>

      <div className="bg-surface-container-low p-8 rounded-3xl border border-outline-variant/10 shadow-sm space-y-10">
        
        {/* API Keys Section */}
        <section>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-primary-container/20 flex items-center justify-center">
              <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>key</span>
            </div>
            <h3 className="text-xl font-bold font-headline text-on-surface">Chaves de API</h3>
          </div>
          
          <div className="space-y-5 bg-surface-container p-6 rounded-2xl border border-outline-variant/5">
            <div>
              <label className="block text-sm font-bold mb-1 text-on-surface-variant uppercase tracking-wider text-[10px]">Anthropic API Key (Claude)</label>
              <input 
                type="password" 
                value={anthropicKey} 
                onChange={e => setAnthropicKey(e.target.value)} 
                placeholder="sk-ant-..."
                className="w-full px-4 py-3 bg-surface-container-highest border border-outline-variant/20 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none text-on-surface transition-all font-mono text-sm" 
              />
              <p className="text-xs text-on-surface-variant mt-2 flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px]">info</span>
                Necessária para gerar mensagens de prospecção.
              </p>
            </div>
            <div>
              <label className="block text-sm font-bold mb-1 text-on-surface-variant uppercase tracking-wider text-[10px]">Gemini API Key</label>
              <input 
                type="password" 
                value={geminiKey} 
                onChange={e => setGeminiKey(e.target.value)} 
                placeholder="AIzaSy..."
                className="w-full px-4 py-3 bg-surface-container-highest border border-outline-variant/20 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none text-on-surface transition-all font-mono text-sm" 
              />
              <p className="text-xs text-on-surface-variant mt-2 flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px]">info</span>
                Necessária para a funcionalidade de conversão de texto em áudio (TTS).
              </p>
            </div>
            <div className="pt-2">
              <button 
                onClick={handleSaveKeys}
                className="flex items-center gap-2 bg-primary hover:bg-primary-dim text-on-primary px-6 py-3 rounded-xl font-bold transition-all shadow-md shadow-primary/20"
              >
                <span className="material-symbols-outlined">save</span>
                <span>Salvar Chaves</span>
              </button>
            </div>
          </div>
        </section>

        <hr className="border-outline-variant/10" />

        {/* Custom Fields Section */}
        <section>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-secondary-container/20 flex items-center justify-center">
              <span className="material-symbols-outlined text-secondary" style={{ fontVariationSettings: "'FILL' 1" }}>list_alt</span>
            </div>
            <div>
              <h3 className="text-xl font-bold font-headline text-on-surface">Campos Personalizados</h3>
              <p className="text-sm text-on-surface-variant">Adicione campos extras para os seus leads (ex: Orçamento, Data de Contrato).</p>
            </div>
          </div>
          
          <div className="bg-surface-container p-6 rounded-2xl border border-outline-variant/5">
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <div className="flex-1">
                <input 
                  type="text" 
                  value={newFieldName}
                  onChange={e => setNewFieldName(e.target.value)}
                  placeholder="Nome do Campo"
                  className="w-full px-4 py-3 bg-surface-container-highest border border-outline-variant/20 rounded-xl focus:ring-2 focus:ring-secondary focus:border-secondary outline-none text-on-surface transition-all"
                />
              </div>
              <div className="sm:w-48">
                <select 
                  value={newFieldType}
                  onChange={e => setNewFieldType(e.target.value as any)}
                  className="w-full px-4 py-3 bg-surface-container-highest border border-outline-variant/20 rounded-xl focus:ring-2 focus:ring-secondary focus:border-secondary outline-none text-on-surface transition-all appearance-none"
                >
                  <option value="text">Texto</option>
                  <option value="number">Número</option>
                  <option value="date">Data</option>
                </select>
              </div>
              <button 
                onClick={handleAddCustomField}
                disabled={!newFieldName.trim()}
                className="flex items-center justify-center gap-2 bg-secondary hover:bg-secondary-dim disabled:opacity-50 disabled:cursor-not-allowed text-on-secondary px-6 py-3 rounded-xl font-bold transition-all shadow-md shadow-secondary/20"
              >
                <span className="material-symbols-outlined">add</span>
                <span className="hidden sm:inline">Adicionar</span>
              </button>
            </div>

            <div className="space-y-3">
              {customFields?.map(field => (
                <div key={field.id} className="flex items-center justify-between p-4 bg-surface-container-highest border border-outline-variant/10 rounded-xl group hover:border-outline-variant/30 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-on-surface-variant">
                      <span className="material-symbols-outlined text-[18px]">
                        {field.type === 'text' ? 'match_case' : field.type === 'number' ? '123' : 'calendar_today'}
                      </span>
                    </div>
                    <div>
                      <p className="font-bold text-on-surface">{field.name}</p>
                      <p className="text-xs text-on-surface-variant uppercase tracking-wider font-medium">
                        {field.type === 'text' ? 'Texto' : field.type === 'number' ? 'Número' : 'Data'}
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={() => deleteCustomField(field.id)}
                    className="p-2 text-on-surface-variant hover:text-error hover:bg-error/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                    title="Excluir Campo"
                  >
                    <span className="material-symbols-outlined">delete</span>
                  </button>
                </div>
              ))}
              {(!customFields || customFields.length === 0) && (
                <div className="text-center py-8 border-2 border-dashed border-outline-variant/20 rounded-xl">
                  <span className="material-symbols-outlined text-4xl text-on-surface-variant/50 mb-2">format_list_bulleted</span>
                  <p className="text-sm text-on-surface-variant">Nenhum campo personalizado cadastrado.</p>
                </div>
              )}
            </div>
          </div>
        </section>

        <hr className="border-outline-variant/10" />

        {/* Backup Section */}
        <section>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-tertiary-container/20 flex items-center justify-center">
              <span className="material-symbols-outlined text-tertiary" style={{ fontVariationSettings: "'FILL' 1" }}>cloud_sync</span>
            </div>
            <h3 className="text-xl font-bold font-headline text-on-surface">Backup e Restauração</h3>
          </div>
          
          <div className="bg-surface-container p-6 rounded-2xl border border-outline-variant/5">
            <div className="flex flex-wrap gap-4">
              <button 
                onClick={handleExport}
                className="flex items-center gap-2 bg-surface-container-highest hover:bg-surface-bright text-on-surface px-6 py-3 rounded-xl font-bold transition-all border border-outline-variant/10"
              >
                <span className="material-symbols-outlined">download</span>
                <span>Exportar Dados (JSON)</span>
              </button>
              
              <label className="flex items-center gap-2 bg-surface-container-highest hover:bg-surface-bright text-on-surface px-6 py-3 rounded-xl font-bold transition-all border border-outline-variant/10 cursor-pointer">
                <span className="material-symbols-outlined">upload</span>
                <span>Importar Dados</span>
                <input type="file" accept=".json" onChange={handleImport} className="hidden" />
              </label>
            </div>
            <p className="text-xs text-on-surface-variant mt-4 flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">shield</span>
              Todos os dados são salvos localmente no seu navegador (localStorage).
            </p>
          </div>
        </section>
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
