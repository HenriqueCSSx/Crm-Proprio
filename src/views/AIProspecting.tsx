import React, { useState } from 'react';
import { useAppStore } from '../store';

export default function AIProspecting() {
  const { leads, settings, addHistory, updateLead } = useAppStore();
  const [selectedLead, setSelectedLead] = useState('');
  const [niche, setNiche] = useState('');
  const [tone, setTone] = useState('casual');
  const [service, setService] = useState('');
  const [generatedMessage, setGeneratedMessage] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleGenerate = async () => {
    if (!settings.anthropicKey) {
      showToast('Configure sua chave da Anthropic nas Configurações.');
      return;
    }
    const lead = leads.find(l => l.id === selectedLead);
    if (!lead) {
      showToast('Selecione um lead.');
      return;
    }
    if (!niche || !service) {
      showToast('Preencha nicho e serviço.');
      return;
    }

    setIsGenerating(true);
    try {
      const prompt = `Crie uma mensagem de prospecção para WhatsApp. Nome do lead: ${lead.name}. Nicho: ${niche}. Serviço oferecido: ${service}. Tom: ${tone}. Seja breve, persuasivo e natural. Não inclua placeholders, gere o texto pronto para envio.`;

      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'x-api-key': settings.anthropicKey,
          'anthropic-version': '2023-06-01',
          'content-type': 'application/json',
          'anthropic-dangerously-allow-browser': 'true'
        },
        body: JSON.stringify({
          model: 'claude-3-5-sonnet-20241022', // Using latest available model
          max_tokens: 1024,
          messages: [{ role: 'user', content: prompt }]
        })
      });

      if (!response.ok) {
         const err = await response.json();
         throw new Error(err.error?.message || 'Erro na API');
      }

      const data = await response.json();
      setGeneratedMessage(data.content[0].text);
    } catch (error: any) {
      showToast('Erro ao gerar mensagem: ' + error.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleTTS = async () => {
    if (!generatedMessage) return;
    const apiKey = settings.geminiKey;
    if (!apiKey) {
      showToast('Configure sua chave do Gemini nas Configurações para usar o TTS.');
      return;
    }

    setIsSpeaking(true);
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: generatedMessage }] }]
        })
      });

      if (!response.ok) throw new Error('Erro na API do Gemini TTS');

      const data = await response.json();
      const base64Audio = data.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        const audio = new Audio(`data:audio/wav;base64,${base64Audio}`);
        audio.play();
        audio.onended = () => setIsSpeaking(false);
      } else {
        throw new Error('Áudio não retornado');
      }
    } catch (error: any) {
      showToast('Erro no TTS: ' + error.message);
      setIsSpeaking(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedMessage);
    showToast('Mensagem copiada!');
  };

  const handleSend = () => {
    const lead = leads.find(l => l.id === selectedLead);
    if (!lead) return;
    const url = `https://wa.me/${lead.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(generatedMessage)}`;
    window.open(url, '_blank');
    updateLead(lead.id, { ...lead, status: 'pendente' });
    addHistory(lead.id, 'Contato iniciado (Prospecção IA) - Movido para Pendente');
    showToast('Lead movido para a aba de Prospecção!');
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="mb-10">
        <h2 className="text-4xl font-extrabold tracking-tight text-on-surface mb-2 font-headline">Prospecção IA</h2>
        <p className="text-on-surface-variant max-w-lg">Crie mensagens personalizadas e persuasivas usando Inteligência Artificial para aumentar sua taxa de conversão.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-surface-container-low p-8 rounded-3xl border border-outline-variant/10 shadow-sm space-y-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-tertiary-container/20 flex items-center justify-center">
              <span className="material-symbols-outlined text-tertiary" style={{ fontVariationSettings: "'FILL' 1" }}>tune</span>
            </div>
            <h3 className="text-xl font-bold font-headline text-on-surface">Configurar Mensagem</h3>
          </div>
          
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-bold mb-1 text-on-surface-variant uppercase tracking-wider text-[10px]">Selecione o Lead</label>
              <div className="relative">
                <select value={selectedLead} onChange={e => setSelectedLead(e.target.value)} className="w-full px-4 py-3 bg-surface-container-highest border border-outline-variant/20 rounded-xl focus:ring-2 focus:ring-tertiary focus:border-tertiary outline-none text-on-surface transition-all appearance-none">
                  <option value="">Selecione...</option>
                  {leads.filter(l => l.status === 'novo').map(l => (
                    <option key={l.id} value={l.id}>{l.name} - {l.whatsapp}</option>
                  ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant">
                  <span className="material-symbols-outlined">expand_more</span>
                </div>
              </div>
              <p className="text-xs text-on-surface-variant mt-2 flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px]">info</span>
                Mostrando apenas leads com status "Novo".
              </p>
            </div>

            <div>
              <label className="block text-sm font-bold mb-1 text-on-surface-variant uppercase tracking-wider text-[10px]">Nicho/Segmento Alvo</label>
              <input type="text" placeholder="Ex: Clínica de Estética" value={niche} onChange={e => setNiche(e.target.value)} className="w-full px-4 py-3 bg-surface-container-highest border border-outline-variant/20 rounded-xl focus:ring-2 focus:ring-tertiary focus:border-tertiary outline-none text-on-surface transition-all" />
            </div>

            <div>
              <label className="block text-sm font-bold mb-1 text-on-surface-variant uppercase tracking-wider text-[10px]">Serviço Oferecido</label>
              <input type="text" placeholder="Ex: Gestão de Tráfego" value={service} onChange={e => setService(e.target.value)} className="w-full px-4 py-3 bg-surface-container-highest border border-outline-variant/20 rounded-xl focus:ring-2 focus:ring-tertiary focus:border-tertiary outline-none text-on-surface transition-all" />
            </div>

            <div>
              <label className="block text-sm font-bold mb-1 text-on-surface-variant uppercase tracking-wider text-[10px]">Tom da Mensagem</label>
              <div className="relative">
                <select value={tone} onChange={e => setTone(e.target.value)} className="w-full px-4 py-3 bg-surface-container-highest border border-outline-variant/20 rounded-xl focus:ring-2 focus:ring-tertiary focus:border-tertiary outline-none text-on-surface transition-all appearance-none">
                  <option value="casual">Casual e Amigável</option>
                  <option value="formal">Formal e Profissional</option>
                  <option value="direto">Direto ao Ponto</option>
                  <option value="engracado">Descontraído/Engraçado</option>
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant">
                  <span className="material-symbols-outlined">expand_more</span>
                </div>
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={isGenerating || !selectedLead}
              className="w-full flex items-center justify-center gap-2 bg-tertiary hover:bg-tertiary-dim disabled:opacity-50 disabled:cursor-not-allowed text-on-tertiary py-3.5 rounded-xl transition-all font-bold mt-6 shadow-md shadow-tertiary/20"
            >
              {isGenerating ? <span className="material-symbols-outlined animate-spin">progress_activity</span> : <span className="material-symbols-outlined">auto_awesome</span>}
              <span>{isGenerating ? 'Gerando...' : 'Gerar Mensagem Personalizada'}</span>
            </button>
          </div>
        </div>

        <div className="bg-surface-container-low p-8 rounded-3xl border border-outline-variant/10 shadow-sm flex flex-col">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-primary-container/20 flex items-center justify-center">
              <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>chat</span>
            </div>
            <h3 className="text-xl font-bold font-headline text-on-surface">Resultado</h3>
          </div>
          
          <textarea
            value={generatedMessage}
            onChange={e => setGeneratedMessage(e.target.value)}
            placeholder="A mensagem gerada aparecerá aqui. Você pode editá-la antes de enviar."
            className="w-full flex-1 min-h-[300px] px-5 py-4 bg-surface-container-highest border border-outline-variant/20 rounded-2xl focus:ring-2 focus:ring-primary focus:border-primary outline-none resize-none mb-6 text-on-surface leading-relaxed"
          ></textarea>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <button
              onClick={handleTTS}
              disabled={!generatedMessage || isSpeaking}
              className="flex items-center justify-center gap-2 bg-surface-container-highest hover:bg-surface-bright disabled:opacity-50 text-on-surface py-3 px-4 rounded-xl transition-colors border border-outline-variant/10 font-bold text-sm"
            >
              {isSpeaking ? <span className="material-symbols-outlined animate-spin text-[20px]">progress_activity</span> : <span className="material-symbols-outlined text-[20px]">volume_up</span>}
              <span className="hidden sm:inline">Ouvir</span>
            </button>
            
            <button
              onClick={handleCopy}
              disabled={!generatedMessage}
              className="flex items-center justify-center gap-2 bg-surface-container-highest hover:bg-surface-bright disabled:opacity-50 text-on-surface py-3 px-4 rounded-xl transition-colors border border-outline-variant/10 font-bold text-sm"
            >
              <span className="material-symbols-outlined text-[20px]">content_copy</span>
              <span className="hidden sm:inline">Copiar</span>
            </button>

            <button
              onClick={handleSend}
              disabled={!generatedMessage}
              className="col-span-2 sm:col-span-1 flex items-center justify-center gap-2 bg-secondary hover:bg-secondary-dim disabled:opacity-50 text-on-secondary py-3 px-4 rounded-xl transition-colors font-bold text-sm shadow-md shadow-secondary/20"
            >
              <span className="material-symbols-outlined text-[20px]">send</span>
              <span>Enviar</span>
            </button>
          </div>
        </div>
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
