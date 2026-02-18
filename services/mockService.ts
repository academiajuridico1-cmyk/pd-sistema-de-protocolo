import { Protocol, User, Company, Department, Classifier, Delegation, OrganicUnit, AnyEntity, ProtocolItem, ProtocolHistoryItem, Entity, Notification } from '../types';

const STORAGE_KEYS = {
  PROTOCOLS: 'pd_protocols',
  USERS: 'pd_users',
  COMPANIES: 'pd_companies',
  DEPARTMENTS: 'pd_departments',
  CLASSIFIERS: 'pd_classifiers',
  DELEGATIONS: 'pd_delegations',
  ORGANIC_UNITS: 'pd_organic_units',
  ITEMS: 'pd_items', // Items catalog
  NOTIFICATIONS: 'pd_notifications'
};

// Configuration from env (simulated for browser environment)
const EMAIL_CONFIG = {
    user: (import.meta as any).env?.VITE_EMAIL_USER || 'moianeaabel@gmail.com',
    pass: (import.meta as any).env?.VITE_EMAIL_PASS || 'ovbq legc njlf gudu',
    baseUrl: (import.meta as any).env?.VITE_APP_URL || window.location.origin
};

const initialProtocols: Protocol[] = [];

const initialClassifiers: Classifier[] = [
  { id: '1', subject: 'Requerimento de Férias', code: 'RH-001' },
  { id: '2', subject: 'Solicitação de Compra', code: 'FIN-002' },
];

const initialDelegations: Delegation[] = [
  { id: '1', name: 'Sede Principal', address: 'Av. Central, 1000' }
];

const initialUsers: User[] = [
  { id: '1', name: 'Administrador', email: 'admin@pd.com', whatsapp: '000000000', role: 'Admin', hasAccess: true }
];

export const MockService = {
  // Generic Helpers
  getList: <T>(key: string): T[] => {
    const data = localStorage.getItem(key);
    if (!data) return [];
    return JSON.parse(data);
  },

  saveItem: <T extends { id: string }>(key: string, item: T): T => {
    const list = MockService.getList<T>(key);
    const idx = list.findIndex(i => i.id === item.id);
    if (idx >= 0) {
      list[idx] = item;
    } else {
      list.push(item);
    }
    localStorage.setItem(key, JSON.stringify(list));
    return item;
  },

  deleteItem: (key: string, id: string) => {
    const list = MockService.getList<any>(key);
    const filtered = list.filter(i => i.id !== id);
    localStorage.setItem(key, JSON.stringify(filtered));
  },

  // Specific Accessors (for type safety and initialization)
  getProtocols: (): Protocol[] => {
    const data = localStorage.getItem(STORAGE_KEYS.PROTOCOLS);
    return data ? JSON.parse(data) : initialProtocols;
  },

  saveProtocol: (protocol: Protocol) => {
    // Ensure history exists
    if (!protocol.history) protocol.history = [];
    return MockService.saveItem(STORAGE_KEYS.PROTOCOLS, protocol);
  },
  
  // Updated to support moving the document (changing destination)
  addProtocolMove: (protocolId: string, move: ProtocolHistoryItem, newStatus?: string, newDestination?: Entity) => {
    const protocols = MockService.getProtocols();
    const protocolIndex = protocols.findIndex(p => p.id === protocolId);
    
    if (protocolIndex >= 0) {
        const protocol = protocols[protocolIndex];
        if (!protocol.history) protocol.history = [];
        
        protocol.history.push(move);
        
        if (newStatus) {
            protocol.status = newStatus as any;
        }

        // Move the protocol to a new location
        if (newDestination) {
            protocol.destination = newDestination;
        }
        
        protocols[protocolIndex] = protocol;
        localStorage.setItem(STORAGE_KEYS.PROTOCOLS, JSON.stringify(protocols));
        return protocol;
    }
    return null;
  },

  getClassifiers: (): Classifier[] => {
    const data = localStorage.getItem(STORAGE_KEYS.CLASSIFIERS);
    return data ? JSON.parse(data) : initialClassifiers;
  },

  getDelegations: (): Delegation[] => {
    const data = localStorage.getItem(STORAGE_KEYS.DELEGATIONS);
    return data ? JSON.parse(data) : initialDelegations;
  },
  
  getOrganicUnits: (): OrganicUnit[] => MockService.getList(STORAGE_KEYS.ORGANIC_UNITS),
  
  getDepartments: (): Department[] => MockService.getList(STORAGE_KEYS.DEPARTMENTS),

  getUsers: (): User[] => {
    const data = localStorage.getItem(STORAGE_KEYS.USERS);
    return data ? JSON.parse(data) : initialUsers;
  },

  getCompanies: (): Company[] => MockService.getList(STORAGE_KEYS.COMPANIES),

  getItemsCatalog: (): ProtocolItem[] => MockService.getList(STORAGE_KEYS.ITEMS),

  getNotifications: (): Notification[] => MockService.getList(STORAGE_KEYS.NOTIFICATIONS),

  markNotificationAsRead: (id: string) => {
    const list = MockService.getNotifications();
    const idx = list.findIndex(n => n.id === id);
    if (idx >= 0) {
        list[idx].read = true;
        localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(list));
    }
  },

  moveNotificationToTrash: (id: string) => {
    const list = MockService.getNotifications();
    const idx = list.findIndex(n => n.id === id);
    if (idx >= 0) {
        list[idx].folder = 'trash';
        localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(list));
    }
  },

  // Simulates sending notifications and saves them to the inbox
  sendNotification: (type: 'email' | 'whatsapp', to: string, message: string) => {
    const list = MockService.getNotifications();
    
    // Parse subject from message (simple heuristic: first sentence or part before colon)
    let subject = 'Notificação do Sistema';
    if (message.includes('Protocolo')) {
        const match = message.match(/(Protocolo .+?):/);
        if (match) subject = match[1];
        else subject = message.split('.')[0];
    } else if (message.includes('Credenciais')) {
        subject = 'Acesso ao Sistema PD';
    }

    const newNotif: Notification = {
        id: Date.now().toString(),
        type,
        to,
        from: `Sistema PD <${EMAIL_CONFIG.user}>`,
        subject: subject.length > 50 ? subject.substring(0, 50) + '...' : subject,
        message,
        date: new Date().toISOString(),
        read: false,
        folder: 'inbox'
    };
    
    // Add to beginning of list
    list.unshift(newNotif);
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(list));
    console.log(`[SIMULATION] Sending ${type} to ${to} using ${EMAIL_CONFIG.user}: ${message}`);
  },

  sendUserEmail: (to: string, subject: string, message: string) => {
    const list = MockService.getNotifications();
    const currentUserEmail = EMAIL_CONFIG.user; 
    const now = new Date().toISOString();
    
    // 1. Add to Sent folder (Sender's Record)
    list.unshift({
        id: Date.now().toString() + '_sent',
        type: 'email',
        to,
        from: currentUserEmail,
        subject,
        message,
        date: now,
        read: true,
        folder: 'sent'
    });

    // 2. Simulate Delivery to Inbox (Recipient's Record)
    // This allows seeing the email in the Inbox as well for demo purposes
    list.unshift({
        id: Date.now().toString() + '_inbox',
        type: 'email',
        to,
        from: currentUserEmail,
        subject,
        message,
        date: now,
        read: false,
        folder: 'inbox'
    });
    
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(list));
  },

  // Generates a formal credential email
  sendCredentialEmail: (user: User, passwordRaw: string) => {
      const subject = "Bem-vindo ao PD - Suas Credenciais de Acesso";
      const loginLink = `${EMAIL_CONFIG.baseUrl}/login`;
      
      const message = `Olá ${user.name},

Seu cadastro no Sistema de Protocolo de Documentos (PD) foi realizado com sucesso.

Abaixo estão suas credenciais de acesso:

------------------------------------------------
Usuário (Email): ${user.email}
Senha Temporária: ${passwordRaw}
------------------------------------------------

Para acessar o sistema, clique no link abaixo:
${loginLink}

Recomendamos que você altere sua senha após o primeiro acesso.

Atenciosamente,
Equipe de RH / TI
Enviado via ${EMAIL_CONFIG.user}`;

      // 1. Send to the user's "Inbox" (Simulated in RHEmailSystem)
      MockService.sendNotification('email', user.email, message);

      // 2. Also log in "Sent" folder of the Admin/System
      const list = MockService.getNotifications();
      list.unshift({
        id: Date.now().toString() + '_sent',
        type: 'email',
        to: user.email,
        from: EMAIL_CONFIG.user,
        subject: subject,
        message: message,
        date: new Date().toISOString(),
        read: true,
        folder: 'sent'
      });
      localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(list));
  },

  KEYS: STORAGE_KEYS
};