export type ProtocolStatus = 'Pendente' | 'Em Andamento' | 'Concluido' | 'Cancelado';

export type ActionType = 'Criação' | 'Despacho' | 'Parecer' | 'Encaminhamento' | 'Conclusão' | 'Cancelamento' | 'Recebimento';

export interface ProtocolHistoryItem {
  id: string;
  date: string;
  actionType: ActionType;
  description: string;
  user: string; // Name of user who performed action
  department: string;
}

export interface ProtocolItem {
  id: string;
  name: string;
  quantity: number;
  value: number;
  returnDate?: string;
  mustReturn: boolean;
  notes?: string;
  returnedInProtocol?: string;
}

export interface Entity {
  id: string;
  type: 'Minha Delegação' | 'Outra Delegação';
  name: string; // Institution/Company Name
  department: string;
  organicUnit: string;
  employeeName: string;
  address: string;
  isCustomAddress: boolean;
}

export interface Protocol {
  id: string;
  number: string;
  date: string;
  subject: string;
  periodicity: 'Normal' | 'Urgente';
  origin: Entity;
  destination: Entity;
  items: ProtocolItem[];
  status: ProtocolStatus;
  attachments: string[]; // Mock URLs
  observations: string;
  createdAt: string;
  history: ProtocolHistoryItem[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  whatsapp: string;
  role: 'Admin' | 'User';
  delegationId?: string;
  departmentId?: string;
  organicUnitId?: string;
  hasAccess: boolean;
}

export interface Notification {
  id: string;
  type: 'email' | 'whatsapp';
  to: string;
  from: string;
  subject: string;
  message: string;
  date: string;
  read: boolean;
  folder?: 'inbox' | 'sent' | 'trash';
}

export interface Company {
  id: string;
  name: string;
  address: string;
  logoUrl?: string;
}

export interface Delegation {
  id: string;
  name: string;
  address: string;
}

export interface OrganicUnit {
  id: string;
  name: string;
}

export interface Department {
  id: string;
  name: string;
  delegationId: string;
  organicUnitId: string;
  managerName: string;
}

export interface Classifier {
  id: string;
  subject: string;
  code: string;
}

// Generic type for our CRUD component
export type AnyEntity = User | Company | Delegation | OrganicUnit | Department | Classifier | ProtocolItem;