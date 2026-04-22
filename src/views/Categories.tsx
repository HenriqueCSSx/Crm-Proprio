import React, { useState } from 'react';
import { useAppStore } from '../store';
import { Category } from '../types';

export default function Categories() {
  const { categories, addCategory, updateCategory, deleteCategory } = useAppStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categoryToDelete, setCategoryToDelete] = useState<string | null>(null);
  const [formData, setFormData] = useState({ name: '', color: '#3b82f6' });

  const handleOpenModal = (category?: Category) => {
    if (category) {
      setEditingCategory(category);
      setFormData({ name: category.name, color: category.color });
    } else {
      setEditingCategory(null);
      setFormData({ name: '', color: '#3b82f6' });
    }
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCategory) {
      updateCategory(editingCategory.id, formData);
    } else {
      addCategory(formData);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    setCategoryToDelete(id);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
        <div>
          <h2 className="text-4xl font-extrabold tracking-tight text-on-surface mb-2 font-headline">Categorias</h2>
          <p className="text-on-surface-variant max-w-lg">Gerencie as categorias para organizar seus leads e clientes de forma eficiente.</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center justify-center gap-2 bg-primary hover:bg-primary-dim text-on-primary px-6 py-3 rounded-xl font-bold transition-all shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-0.5"
        >
          <span className="material-symbols-outlined">add</span>
          <span>Nova Categoria</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {categories.map(category => (
          <div key={category.id} className="bg-surface-container rounded-xl border border-outline-variant/10 shadow-sm p-4 flex justify-between items-center group hover:bg-surface-container-high transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-4 h-4 rounded-full ring-2 ring-outline-variant/20" style={{ backgroundColor: category.color }}></div>
              <span className="font-bold text-on-surface font-headline">{category.name}</span>
            </div>
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={() => handleOpenModal(category)} className="p-2 text-on-surface-variant hover:text-primary hover:bg-primary/10 rounded-lg transition-colors">
                <span className="material-symbols-outlined text-[20px]">edit</span>
              </button>
              <button onClick={() => handleDelete(category.id)} className="p-2 text-on-surface-variant hover:text-error hover:bg-error/10 rounded-lg transition-colors">
                <span className="material-symbols-outlined text-[20px]">delete</span>
              </button>
            </div>
          </div>
        ))}
        {categories.length === 0 && (
          <div className="col-span-full flex-1 flex flex-col items-center justify-center min-h-[300px] bg-surface-container-low rounded-3xl border-none relative overflow-hidden">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-primary/5 blur-[100px] rounded-full pointer-events-none"></div>
            <div className="relative z-10 flex flex-col items-center text-center max-w-sm px-6">
              <div className="w-20 h-20 bg-surface-container-highest rounded-full flex items-center justify-center mb-6 shadow-inner">
                <span className="material-symbols-outlined text-4xl text-on-surface-variant" data-icon="category" style={{ fontVariationSettings: "'FILL' 0" }}>category</span>
              </div>
              <h3 className="text-xl font-headline font-bold text-on-surface mb-2">Nenhuma categoria</h3>
              <p className="text-on-surface-variant text-sm leading-relaxed mb-6">
                Crie categorias para organizar melhor seus leads.
              </p>
            </div>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-surface-container-low rounded-2xl w-full max-w-sm shadow-xl overflow-hidden border border-outline-variant/20">
            <div className="flex justify-between items-center p-4 border-b border-outline-variant/20">
              <h3 className="text-lg font-bold font-headline text-on-surface">{editingCategory ? 'Editar Categoria' : 'Nova Categoria'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-on-surface-variant hover:text-on-surface transition-colors">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleSave} className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-bold mb-1 text-on-surface-variant uppercase tracking-wider text-[10px]">Nome da Categoria</label>
                <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-3 py-2.5 bg-surface-container border border-outline-variant/20 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none text-on-surface transition-all" placeholder="Ex: Influencer" />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1 text-on-surface-variant uppercase tracking-wider text-[10px]">Cor de Identificação</label>
                <div className="flex items-center gap-3">
                  <input required type="color" value={formData.color} onChange={e => setFormData({...formData, color: e.target.value})} className="w-12 h-12 rounded-xl cursor-pointer border-0 p-0 bg-transparent" />
                  <span className="text-sm font-mono text-on-surface-variant uppercase">{formData.color}</span>
                </div>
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
      {categoryToDelete && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-surface-container-low rounded-2xl w-full max-w-sm shadow-xl overflow-hidden p-6 text-center border border-outline-variant/20">
            <div className="w-16 h-16 bg-error/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="material-symbols-outlined text-error text-3xl">warning</span>
            </div>
            <h3 className="text-xl font-bold mb-2 font-headline text-on-surface">Confirmar Exclusão</h3>
            <p className="text-on-surface-variant text-sm mb-8">Tem certeza que deseja excluir esta categoria? Os leads associados a ela poderão ficar sem categoria definida.</p>
            <div className="flex justify-center gap-3">
              <button onClick={() => setCategoryToDelete(null)} className="flex-1 px-4 py-3 text-on-surface-variant hover:bg-surface-container rounded-xl font-bold transition-colors">Cancelar</button>
              <button onClick={() => { deleteCategory(categoryToDelete); setCategoryToDelete(null); }} className="flex-1 px-4 py-3 bg-error hover:bg-error/90 text-on-error rounded-xl font-bold transition-colors shadow-md shadow-error/20">Excluir</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
