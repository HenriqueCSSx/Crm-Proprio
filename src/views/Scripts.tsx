import React, { useState } from 'react';
import { useAppStore } from '../store';
import { Script } from '../types';

export default function Scripts() {
  const { scripts, addScript, updateScript, deleteScript } = useAppStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingScript, setEditingScript] = useState<Script | null>(null);
  const [scriptToDelete, setScriptToDelete] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [formData, setFormData] = useState({ title: '', content: '' });

  const handleOpenModal = (script?: Script) => {
    if (script) {
      setEditingScript(script);
      setFormData({ title: script.title, content: script.content });
    } else {
      setEditingScript(null);
      setFormData({ title: '', content: '' });
    }
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingScript) {
      updateScript(editingScript.id, formData);
    } else {
      addScript(formData);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    setScriptToDelete(id);
  };

  const handleCopy = (content: string) => {
    navigator.clipboard.writeText(content);
    setToastMessage('Script copiado!');
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
        <div>
          <h2 className="text-4xl font-extrabold tracking-tight text-on-surface mb-2 font-headline">Scripts de Abordagem</h2>
          <p className="text-on-surface-variant max-w-lg">Crie e gerencie mensagens padronizadas para agilizar seu contato com os leads.</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center justify-center gap-2 bg-primary hover:bg-primary-dim text-on-primary px-6 py-3 rounded-xl font-bold transition-all shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-0.5"
        >
          <span className="material-symbols-outlined">add</span>
          <span>Novo Script</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {scripts.map(script => (
          <div key={script.id} className="bg-surface-container rounded-xl border border-outline-variant/10 shadow-sm p-6 flex flex-col group hover:bg-surface-container-high transition-colors">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary-container/20 flex items-center justify-center">
                  <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>description</span>
                </div>
                <h3 className="font-bold text-lg text-on-surface font-headline">{script.title}</h3>
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => handleCopy(script.content)} className="p-2 text-on-surface-variant hover:text-secondary hover:bg-secondary/10 rounded-lg transition-colors" title="Copiar">
                  <span className="material-symbols-outlined text-[20px]">content_copy</span>
                </button>
                <button onClick={() => handleOpenModal(script)} className="p-2 text-on-surface-variant hover:text-primary hover:bg-primary/10 rounded-lg transition-colors">
                  <span className="material-symbols-outlined text-[20px]">edit</span>
                </button>
                <button onClick={() => handleDelete(script.id)} className="p-2 text-on-surface-variant hover:text-error hover:bg-error/10 rounded-lg transition-colors">
                  <span className="material-symbols-outlined text-[20px]">delete</span>
                </button>
              </div>
            </div>
            <div className="bg-surface-container-highest p-4 rounded-xl text-sm text-on-surface-variant whitespace-pre-wrap flex-1 border border-outline-variant/5">
              {script.content}
            </div>
            <div className="mt-4 flex items-center gap-2 text-xs text-primary">
              <span className="material-symbols-outlined text-[16px]">lightbulb</span>
              <p>Dica: Use <span className="font-mono font-bold bg-primary/10 px-1 rounded">{'{nome}'}</span> para ser substituído pelo nome do lead.</p>
            </div>
          </div>
        ))}
        {scripts.length === 0 && (
          <div className="col-span-full flex-1 flex flex-col items-center justify-center min-h-[400px] bg-surface-container-low rounded-3xl border-none relative overflow-hidden">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/5 blur-[120px] rounded-full pointer-events-none"></div>
            <div className="relative z-10 flex flex-col items-center text-center max-w-sm px-6">
              <div className="w-24 h-24 bg-surface-container-highest rounded-full flex items-center justify-center mb-6 shadow-inner">
                <span className="material-symbols-outlined text-5xl text-on-surface-variant" data-icon="description" style={{ fontVariationSettings: "'FILL' 0" }}>description</span>
              </div>
              <h3 className="text-2xl font-headline font-bold text-on-surface mb-3">Nenhum script cadastrado</h3>
              <p className="text-on-surface-variant text-sm leading-relaxed mb-8">
                Crie scripts de abordagem para economizar tempo ao contatar seus leads.
              </p>
            </div>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-surface-container-low rounded-2xl w-full max-w-lg shadow-xl overflow-hidden border border-outline-variant/20">
            <div className="flex justify-between items-center p-4 border-b border-outline-variant/20">
              <h3 className="text-lg font-bold font-headline text-on-surface">{editingScript ? 'Editar Script' : 'Novo Script'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-on-surface-variant hover:text-on-surface transition-colors">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleSave} className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-bold mb-1 text-on-surface-variant uppercase tracking-wider text-[10px]">Título do Script</label>
                <input required type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full px-3 py-2.5 bg-surface-container border border-outline-variant/20 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none text-on-surface transition-all" placeholder="Ex: Abordagem Inicial" />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1 text-on-surface-variant uppercase tracking-wider text-[10px]">Conteúdo da Mensagem</label>
                <textarea required rows={6} value={formData.content} onChange={e => setFormData({...formData, content: e.target.value})} className="w-full px-3 py-2.5 bg-surface-container border border-outline-variant/20 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none text-on-surface transition-all" placeholder="Olá {nome}, tudo bem?"></textarea>
              </div>
              <div className="pt-6 flex justify-end gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 text-on-surface-variant hover:bg-surface-container rounded-xl font-bold transition-colors">Cancelar</button>
                <button type="submit" className="px-5 py-2.5 bg-primary hover:bg-primary-dim text-on-primary rounded-xl font-bold transition-colors shadow-md shadow-primary/20">Salvar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {scriptToDelete && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-surface-container-low rounded-2xl w-full max-w-sm shadow-xl overflow-hidden p-6 text-center border border-outline-variant/20">
            <div className="w-16 h-16 bg-error/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="material-symbols-outlined text-error text-3xl">warning</span>
            </div>
            <h3 className="text-xl font-bold mb-2 font-headline text-on-surface">Confirmar Exclusão</h3>
            <p className="text-on-surface-variant text-sm mb-8">Tem certeza que deseja excluir este script?</p>
            <div className="flex justify-center gap-3">
              <button onClick={() => setScriptToDelete(null)} className="flex-1 px-4 py-3 text-on-surface-variant hover:bg-surface-container rounded-xl font-bold transition-colors">Cancelar</button>
              <button onClick={() => { deleteScript(scriptToDelete); setScriptToDelete(null); }} className="flex-1 px-4 py-3 bg-error hover:bg-error/90 text-on-error rounded-xl font-bold transition-colors shadow-md shadow-error/20">Excluir</button>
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
