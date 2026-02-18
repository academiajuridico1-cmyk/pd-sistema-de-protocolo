import React, { useState } from 'react';
import { 
  BookOpen, LayoutDashboard, PlusCircle, Building, Users, FileText, 
  Settings, LogOut, Menu, UserPlus, LogIn, Eye, EyeOff, RotateCcw, List, Mail
} from 'lucide-react';
import { Dashboard } from './pages/Dashboard';
import { NewProtocolForm } from './pages/NewProtocolForm';
import { ProtocolList } from './pages/ProtocolList';
import { RHEmailSystem } from './pages/RHEmailSystem';
import { Modal } from './components/Modal';
import { Protocol } from './types';
import { MockService } from './services/mockService';
import { EntityCRUD, FieldConfig } from './components/EntityCRUD';

// --- Landing Page Components ---
const LandingPage = ({ onNavigate }: { onNavigate: (page: string) => void }) => (
  <div className="min-h-screen flex flex-col bg-white">
    <header className="py-4 px-6 md:px-12 flex justify-between items-center border-b">
      <div className="flex items-center gap-2 font-bold text-2xl text-blue-700">
        <div className="w-10 h-10 bg-blue-700 text-white rounded-lg flex items-center justify-center text-xl">PD</div>
        Protocolo
      </div>
      <div className="flex gap-4">
        <button onClick={() => onNavigate('login')} className="px-4 py-2 text-gray-600 hover:text-blue-700 font-medium">Entrar</button>
        <button onClick={() => onNavigate('register')} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 shadow-md">Inscreva-se</button>
      </div>
    </header>

    <main className="flex-1">
      <section className="py-20 px-6 text-center bg-gradient-to-b from-blue-50 to-white">
        <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-6">
          Protocolo de Documento
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-10">
          Saiba como os documentos são processados, tramitados e arquivados de forma segura. Otimize a gestão da sua instituição hoje.
        </p>
        <button onClick={() => onNavigate('register')} className="px-8 py-4 bg-blue-600 text-white text-lg font-bold rounded-lg shadow-lg hover:bg-blue-700 transform transition hover:-translate-y-1">
          Começar Agora
        </button>
      </section>

      <section className="py-16 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">Como é Tramitado?</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                {[
                    { step: 1, title: 'Recebimento', desc: 'O documento é registrado no sistema, gerando um número único para rastreabilidade.' },
                    { step: 2, title: 'Classificação', desc: 'O documento é analisado e encaminhado para o departamento responsável.' },
                    { step: 3, title: 'Análise', desc: 'Responsáveis avaliam, anexam e despacham. Status atualizado em tempo real.' },
                    { step: 4, title: 'Conclusão', desc: 'Decisão final tomada, o documento é digitalizado, arquivado ou devolvido.' }
                ].map((item) => (
                    <div key={item.step} className="p-6 bg-gray-50 rounded-xl border border-gray-100 hover:shadow-lg transition">
                        <div className="w-12 h-12 bg-blue-100 text-blue-700 font-bold rounded-full flex items-center justify-center text-xl mb-4">{item.step}</div>
                        <h3 className="text-xl font-bold mb-2">{item.title}</h3>
                        <p className="text-gray-600 text-sm leading-relaxed">{item.desc}</p>
                    </div>
                ))}
            </div>
        </div>
      </section>
    </main>

    <footer className="bg-gray-900 text-gray-400 py-8 text-center border-t border-gray-800">
      <p className="mb-2">Sistema completo de gestão documental.</p>
      <p>© 2026 PD – Sistema de Protocolo de documento</p>
    </footer>
  </div>
);

// --- Auth Components ---
const AuthPage = ({ type, onAuthSuccess, onNavigate }: { type: 'login' | 'register', onAuthSuccess: () => void, onNavigate: (page: string) => void }) => {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', whatsapp: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAuthSuccess();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') onNavigate('landing');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4" onKeyDown={handleKeyDown} tabIndex={0}>
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8">
        <div className="text-center mb-8">
            <div className="inline-block p-3 bg-blue-100 rounded-lg text-blue-700 mb-4">
                <BookOpen size={32} />
            </div>
            <h2 className="text-2xl font-bold text-gray-800">Protocolo de Documento</h2>
            <p className="text-gray-500 mt-2">{type === 'login' ? 'Entre na sua conta' : 'Crie sua nova conta'}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
            {type === 'register' && (
                 <>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Nome Completo</label>
                        <input required type="text" className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Seu nome" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp</label>
                        <input required type="tel" className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="(00) 00000-0000" value={formData.whatsapp} onChange={e => setFormData({...formData, whatsapp: e.target.value})} />
                    </div>
                 </>
            )}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input required type="email" className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="seu@email.com" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Senha</label>
                <div className="relative">
                    <input required type={showPassword ? "text" : "password"} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="••••••••" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-2.5 text-gray-400">
                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                </div>
            </div>

            <button type="submit" className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition duration-200 mt-6">
                {type === 'login' ? 'Entrar (Enter)' : 'Inscrever-se (Enter)'}
            </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-600">
            {type === 'login' ? (
                <>
                    <p className="cursor-pointer hover:text-blue-600 mb-2">Esqueceu a senha?</p>
                    <p>Não tem conta? <button onClick={() => onNavigate('register')} className="text-blue-600 font-bold hover:underline">Registe-se</button></p>
                </>
            ) : (
                <p>Já tem conta? <button onClick={() => onNavigate('login')} className="text-blue-600 font-bold hover:underline">Faça Login</button></p>
            )}
        </div>
        <p className="text-center text-xs text-gray-400 mt-4">Pressione ESC para sair</p>
      </div>
    </div>
  );
};

// --- App Layout ---
const AppLayout = ({ children, onNavigate }: { children?: React.ReactNode, onNavigate: (p: string) => void }) => {
  const [isSidebarOpen, setSidebarOpen] = useState(true);

  const navItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Painel de Controle' },
    { id: 'newProtocol', icon: PlusCircle, label: 'Novo Protocolo', action: true },
    { id: 'emailSystem', icon: Mail, label: 'E-mail Corporativo' }, // New Email System
    { id: 'protocols', icon: List, label: 'Protocolos' },
    { id: 'returnItems', icon: RotateCcw, label: 'Retorno de Itens' },
    { id: 'delegation', icon: Building, label: 'Delegação' },
    { id: 'organic', icon: Settings, label: 'Unidade Orgânica' },
    { id: 'employees', icon: Users, label: 'Funcionário' },
    { id: 'departments', icon: Building, label: 'Departamento' },
    { id: 'classifiers', icon: FileText, label: 'Classificador Doc.' },
    { id: 'company', icon: Building, label: 'Empresa / Instituição' },
    { id: 'itemsCatalog', icon: FileText, label: 'Item de Protocolo' },
  ];

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
        {/* Sidebar */}
        <aside className={`${isSidebarOpen ? 'w-64' : 'w-20'} bg-white shadow-xl transition-all duration-300 flex flex-col z-20`}>
            <div className="h-16 flex items-center justify-between px-4 border-b">
                {isSidebarOpen ? (
                    <div className="flex items-center gap-2 font-bold text-blue-700 text-xl">
                        <div className="p-1 bg-blue-700 text-white rounded">PD</div>
                        <span>Protocolo</span>
                    </div>
                ) : (
                    <div className="p-1 bg-blue-700 text-white rounded font-bold mx-auto">PD</div>
                )}
                <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="text-gray-500 hover:text-blue-600">
                    <Menu size={20} />
                </button>
            </div>

            <nav className="flex-1 overflow-y-auto py-4">
                <ul className="space-y-1">
                    {navItems.map((item) => (
                        <li key={item.id}>
                            <button 
                                onClick={() => onNavigate(item.id)}
                                className={`w-full flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-blue-50 hover:text-blue-700 transition-colors ${item.action ? 'text-blue-600 font-semibold' : ''}`}
                            >
                                <item.icon size={20} />
                                {isSidebarOpen && <span>{item.label}</span>}
                            </button>
                        </li>
                    ))}
                </ul>
            </nav>

            <div className="p-4 border-t">
                <button onClick={() => onNavigate('landing')} className="flex items-center gap-3 text-red-500 hover:bg-red-50 w-full p-2 rounded transition-colors">
                    <LogOut size={20} />
                    {isSidebarOpen && <span>Sair</span>}
                </button>
            </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto flex flex-col">
            <header className="h-16 bg-white border-b flex items-center justify-between px-6 shadow-sm sticky top-0 z-10">
                <h1 className="text-lg font-semibold text-gray-800">Sistema de Gestão Documental</h1>
                <div className="flex items-center gap-4">
                   <div className="text-right hidden sm:block">
                       <p className="text-sm font-bold text-gray-700">Administrador</p>
                       <p className="text-xs text-gray-500">Sede Principal</p>
                   </div>
                   <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center text-gray-600 font-bold">
                       AD
                   </div>
                </div>
            </header>
            <div className="p-6">
                {children}
            </div>
        </main>
    </div>
  );
};

// --- CRUD Config Definitions ---

const delegationFields: FieldConfig[] = [
    { name: 'name', label: 'Nome da Delegação', type: 'text', required: true, width: 'full' },
    { name: 'address', label: 'Endereço', type: 'text', required: true, width: 'full' },
];

const organicUnitFields: FieldConfig[] = [
    { name: 'name', label: 'Nome da Unidade Orgânica', type: 'text', required: true, width: 'full' },
];

const companyFields: FieldConfig[] = [
    { name: 'name', label: 'Nome da Empresa', type: 'text', required: true, width: 'full' },
    { name: 'address', label: 'Endereço', type: 'text', required: true, width: 'full' },
    { name: 'logoUrl', label: 'Logotipo', type: 'file', width: 'full' },
];

const classifierFields: FieldConfig[] = [
    { name: 'subject', label: 'Assunto', type: 'text', required: true, width: 'full' },
    { name: 'code', label: 'Código', type: 'text', required: true, width: 'half' },
];

const itemFields: FieldConfig[] = [
    { name: 'name', label: 'Nome do Item', type: 'text', required: true, width: 'full' },
    { name: 'description', label: 'Descrição', type: 'text', width: 'full' },
];

const getEmployeeFields = (): FieldConfig[] => [
    { name: 'name', label: 'Nome Completo', type: 'text', required: true, width: 'full' },
    { name: 'email', label: 'Email', type: 'email', required: true, width: 'half' },
    { name: 'whatsapp', label: 'WhatsApp', type: 'tel', required: true, width: 'half' },
    { name: 'role', label: 'Função', type: 'select', options: [{label: 'Usuário', value: 'User'}, {label: 'Administrador', value: 'Admin'}], required: true },
    { name: 'delegationId', label: 'Delegação', type: 'select', dynamicOptions: () => MockService.getDelegations().map(d => ({label: d.name, value: d.id})) },
    { name: 'departmentId', label: 'Departamento', type: 'select', dynamicOptions: () => MockService.getDepartments().map(d => ({label: d.name, value: d.id})) },
    { name: 'hasAccess', label: 'Concluir cadastro (Enviar Acesso)', type: 'checkbox' },
];

const getDepartmentFields = (): FieldConfig[] => [
    { name: 'name', label: 'Nome do Departamento', type: 'text', required: true, width: 'full' },
    { name: 'managerName', label: 'Responsável', type: 'text', required: true, width: 'full' },
    { name: 'delegationId', label: 'Delegação', type: 'select', dynamicOptions: () => MockService.getDelegations().map(d => ({label: d.name, value: d.id})), required: true },
    { name: 'organicUnitId', label: 'Unidade Orgânica', type: 'select', dynamicOptions: () => MockService.getOrganicUnits().map(d => ({label: d.name, value: d.id})), required: true },
];

// --- Main App Component ---
export default function App() {
  const [currentPage, setCurrentPage] = useState('landing');
  const [isProtocolModalOpen, setProtocolModalOpen] = useState(false);
  const [isEntityCRUDOpen, setEntityCRUDOpen] = useState(false);
  const [activeCRUD, setActiveCRUD] = useState<{
      title: string; 
      key: string; 
      fields: FieldConfig[]; 
      columns: {key: string, label: string}[]
  } | null>(null);
  
  const [protocols, setProtocols] = useState<Protocol[]>([]);

  React.useEffect(() => {
    setProtocols(MockService.getProtocols());
  }, [isProtocolModalOpen, currentPage]);

  const handleNavigation = (page: string) => {
    if (page === 'dashboard') {
        setCurrentPage('dashboard');
    } else if (page === 'protocols') {
        setCurrentPage('protocols');
    } else if (page === 'newProtocol') {
        setProtocolModalOpen(true);
    } else if (page === 'emailSystem') {
        setCurrentPage('emailSystem');
    } else if (['landing', 'login', 'register'].includes(page)) {
        setCurrentPage(page);
    } else {
        // Map pages to CRUD configs
        let crudConfig = null;
        switch(page) {
            case 'delegation':
                crudConfig = { title: 'Delegação', key: MockService.KEYS.DELEGATIONS, fields: delegationFields, columns: [{key: 'name', label: 'Nome'}, {key: 'address', label: 'Endereço'}] };
                break;
            case 'organic':
                crudConfig = { title: 'Unidade Orgânica', key: MockService.KEYS.ORGANIC_UNITS, fields: organicUnitFields, columns: [{key: 'name', label: 'Nome'}] };
                break;
            case 'company':
                crudConfig = { title: 'Empresa', key: MockService.KEYS.COMPANIES, fields: companyFields, columns: [{key: 'name', label: 'Nome'}, {key: 'address', label: 'Endereço'}] };
                break;
            case 'classifiers':
                crudConfig = { title: 'Classificador', key: MockService.KEYS.CLASSIFIERS, fields: classifierFields, columns: [{key: 'code', label: 'Código'}, {key: 'subject', label: 'Assunto'}] };
                break;
            case 'itemsCatalog':
                 crudConfig = { title: 'Item de Protocolo', key: MockService.KEYS.ITEMS, fields: itemFields, columns: [{key: 'name', label: 'Nome'}] };
                 break;
            case 'employees':
                 crudConfig = { title: 'Funcionário', key: MockService.KEYS.USERS, fields: getEmployeeFields(), columns: [{key: 'name', label: 'Nome'}, {key: 'email', label: 'Email'}, {key: 'role', label: 'Função'}] };
                 break;
            case 'departments':
                 crudConfig = { title: 'Departamento', key: MockService.KEYS.DEPARTMENTS, fields: getDepartmentFields(), columns: [{key: 'name', label: 'Nome'}, {key: 'managerName', label: 'Responsável'}] };
                 break;
             // returnItems is handled separately or could be a complex view
             case 'returnItems':
                  // For now using Generic Items logic but ideally this is a view on Protocols
                  alert("Módulo de Retorno de Itens em desenvolvimento (Visualização de Protocolos Pendentes)");
                  return;
        }

        if (crudConfig) {
            setActiveCRUD(crudConfig);
            setEntityCRUDOpen(true);
        }
    }
  };

  const handleAuthSuccess = () => {
    setCurrentPage('dashboard');
  };

  const handleProtocolSave = (newProtocol: Protocol) => {
    setProtocols([...protocols, newProtocol]);
    setProtocolModalOpen(false); // Close Modal
    setCurrentPage('dashboard'); // Redirect to Dashboard
  };

  if (currentPage === 'landing') return <LandingPage onNavigate={handleNavigation} />;
  if (currentPage === 'login') return <AuthPage type="login" onAuthSuccess={handleAuthSuccess} onNavigate={handleNavigation} />;
  if (currentPage === 'register') return <AuthPage type="register" onAuthSuccess={handleAuthSuccess} onNavigate={handleNavigation} />;

  return (
    <AppLayout onNavigate={handleNavigation}>
      {currentPage === 'dashboard' && <Dashboard protocols={protocols} />}
      {currentPage === 'protocols' && <ProtocolList />}
      {currentPage === 'emailSystem' && <RHEmailSystem />}

      <Modal 
        isOpen={isProtocolModalOpen} 
        onClose={() => setProtocolModalOpen(false)} 
        title="Novo Protocolo"
        maxWidth="max-w-6xl"
      >
        <NewProtocolForm onSave={handleProtocolSave} onClose={() => setProtocolModalOpen(false)} />
      </Modal>

      <Modal
        isOpen={isEntityCRUDOpen && !!activeCRUD}
        onClose={() => setEntityCRUDOpen(false)}
        title={`Gerenciar ${activeCRUD?.title}`}
        maxWidth="max-w-4xl"
      >
        {activeCRUD && (
            <EntityCRUD 
                title={activeCRUD.title}
                storageKey={activeCRUD.key}
                fields={activeCRUD.fields}
                columns={activeCRUD.columns}
                onClose={() => setEntityCRUDOpen(false)}
            />
        )}
      </Modal>
    </AppLayout>
  );
}