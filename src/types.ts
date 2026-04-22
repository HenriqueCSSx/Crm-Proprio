export type Status = 'fechado' | 'negociacao' | 'pendente' | 'recusado' | 'novo';

export interface HistoryEntry {
  id: string;
  date: string;
  action: string;
}

export interface CustomField {
  id: string;
  name: string;
  type: 'text' | 'number' | 'date';
}

export interface Lead {
  id: string;
  name: string;
  instagram: string;
  whatsapp: string;
  categoryId: string;
  notes: string;
  status: Status;
  createdAt: string;
  statusUpdatedAt?: string;
  followUpDate?: string;
  history: HistoryEntry[];
  customData?: Record<string, string>;
}

export interface Category {
  id: string;
  name: string;
  color: string;
}

export interface Script {
  id: string;
  title: string;
  content: string;
}

export interface AppSettings {
  anthropicKey: string;
  geminiKey: string;
  theme: 'light' | 'dark';
}

export interface AppState {
  leads: Lead[];
  categories: Category[];
  scripts: Script[];
  settings: AppSettings;
  customFields: CustomField[];
}
