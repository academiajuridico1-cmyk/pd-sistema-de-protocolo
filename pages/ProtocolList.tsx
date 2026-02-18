import React, { useState, useEffect } from 'react';
import { Search, Eye, Send, FileText, CheckSquare, Clock, ArrowRight, User as UserIcon, MapPin, AlertCircle, FileCheck } from 'lucide-react';
import { Protocol, ProtocolHistoryItem, ActionType, Entity } from '../types';
import { MockService } from '../services/mockService';
import { Modal } from '../components/Modal';

export const ProtocolList: React.FC = () => {
    const [protocols, setProtocols] = useState<Protocol[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedProtocol, setSelectedProtocol] = useState<Protocol | null>(null);
    
    // Workflow State
    const [activeTab, setActiveTab] = useState<'parecer' | 'despacho' | 'encaminhar' | null>(null);
    const [actionText, setActionText] = useState('');
    
    // Forwarding State
    const [forwardDept, setForwardDept] = useState('');
    const [forwardUser, setForwardUser] = useState('');
    const [departments, setDepartments] = useState<any[]>([]);

    useEffect(() => {
        refreshProtocols();
        setDepartments(MockService.getDepartments());
    }, []);

    const refreshProtocols = () => {
        setProtocols(MockService.getProtocols());
    };

    const handleExecuteAction = () => {
        if (!selectedProtocol || !activeTab) return;
        if (!actionText && activeTab !== 'encaminhar') {
            alert("Por favor, digite o conteúdo do documento.");
            return;
        }

        let type: ActionType = 'Parecer';
        let newStatus = selectedProtocol.status;
        let newDestination: Entity | undefined = undefined;

        // Configuration based on Tab
        if (activeTab === 'parecer') {
            type = 'Parecer';
            newStatus = 'Em Andamento';
        } else if (activeTab === 'despacho') {
            type = 'Despacho';
            // Logic: Dispatch usually implies a decision, stays in progress or moves to concluded depending on context
            // Here we assume it keeps in progress until explicitly Concluded or Forwarded
            newStatus = 'Em Andamento'; 
        } else if (activeTab === 'encaminhar') {
            type = 'Encaminhamento';
            if (!forwardDept || !forwardUser) {
                alert("Selecione o departamento e o funcionário para encaminhar.");
                return;
            }
            // Construct new location
            newDestination = {
                ...selectedProtocol.destination, // Keep generic company info
                department: forwardDept,
                employeeName: forwardUser,
                type: 'Minha Delegação' // Assuming internal forwarding
            };
        }

        const newItem: ProtocolHistoryItem = {
            id: Date.now().toString(),
            date: new Date().toISOString(),
            actionType: type,
            description: activeTab === 'encaminhar' 
                ? `Encaminhado para ${forwardDept} aos cuidados de ${forwardUser}. Obs: ${actionText}` 
                : actionText,
            user: 'Administrador (Eu)', // Simulating logged user
            department: selectedProtocol.destination.department // Current context
        };

        const updated = MockService.addProtocolMove(selectedProtocol.id, newItem, newStatus, newDestination);
        
        if (updated) {
            const recipient = newDestination ? newDestination.employeeName : updated.destination.employeeName;
            const message = `Protocolo ${updated.number}: Novo ${type} registrado.`;
            
            MockService.sendNotification('email', recipient, message);
            MockService.sendNotification('whatsapp', recipient, message);

            setSelectedProtocol(updated);
            refreshProtocols();
            setActiveTab(null);
            setActionText('');
            setForwardDept('');
            setForwardUser('');
            alert(`${type} realizado com sucesso!`);
        }
    };

    const handleConclude = () => {
        if (!selectedProtocol) return;
        if (!confirm("Tem certeza que deseja encerrar este protocolo?")) return;

        const newItem: ProtocolHistoryItem = {
            id: Date.now().toString(),
            date: new Date().toISOString(),
            actionType: 'Conclusão',
            description: 'Processo analisado e concluído.',
            user: 'Administrador (Eu)',
            department: selectedProtocol.destination.department
        };

        const updated = MockService.addProtocolMove(selectedProtocol.id, newItem, 'Concluido');
        if (updated) {
            MockService.sendNotification('email', updated.origin.employeeName, `Seu protocolo ${updated.number} foi concluído.`);
            setSelectedProtocol(updated);
            refreshProtocols();
        }
    }

    const filtered = protocols.filter(p => 
        p.number.toLowerCase().includes(searchTerm.toLowerCase()) || 
        p.subject.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            {/* Toolbar */}
            <div className="flex flex-col md:flex-row justify-between items-center bg-white p-4 rounded-lg border shadow-sm gap-4">
                 <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                    <FileText className="text-blue-600"/> Lista de Protocolos
                 </h2>
                 <div className="relative w-full md:w-96">
                    <input 
                        type="text" 
                        placeholder="Pesquisar por número ou assunto..." 
                        className="w-full pl-10 pr-4 py-2 border rounded-full bg-gray-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                    <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
                 </div>
            </div>

            {/* List Table */}
            <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-50 text-gray-600 text-sm uppercase">
                        <tr>
                            <th className="p-4 border-b">Número</th>
                            <th className="p-4 border-b">Data</th>
                            <th className="p-4 border-b">Assunto</th>
                            <th className="p-4 border-b">Localização Atual</th>
                            <th className="p-4 border-b">Status</th>
                            <th className="p-4 border-b text-right">Ações</th>
                        </tr>
                    </thead>
                    <tbody className="text-sm">
                        {filtered.length === 0 ? (
                            <tr><td colSpan={6} className="p-8 text-center text-gray-400">Nenhum protocolo encontrado.</td></tr>
                        ) : (
                            filtered.map(p => (
                                <tr key={p.id} className="hover:bg-blue-50 transition border-b">
                                    <td className="p-4 font-mono font-medium text-blue-700">{p.number}</td>
                                    <td className="p-4">{new Date(p.date).toLocaleDateString()}</td>
                                    <td className="p-4 font-medium text-gray-800">{p.subject}</td>
                                    <td className="p-4 text-gray-500 flex items-center gap-1">
                                        <MapPin size={14} /> {p.destination.department}
                                    </td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                                            p.status === 'Pendente' ? 'bg-yellow-100 text-yellow-700' :
                                            p.status === 'Concluido' ? 'bg-green-100 text-green-700' :
                                            'bg-blue-100 text-blue-700'
                                        }`}>
                                            {p.status}
                                        </span>
                                    </td>
                                    <td className="p-4 text-right">
                                        <button 
                                            onClick={() => setSelectedProtocol(p)}
                                            className="text-blue-600 hover:text-blue-800 flex items-center gap-1 ml-auto font-medium"
                                        >
                                            <Eye size={16} /> Acompanhar
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Workflow & Tracking Modal */}
            <Modal
                isOpen={!!selectedProtocol}
                onClose={() => { setSelectedProtocol(null); setActiveTab(null); }}
                title={`Tramitação do Protocolo: ${selectedProtocol?.number}`}
                maxWidth="max-w-5xl"
            >
                {selectedProtocol && (
                    <div className="flex flex-col h-[75vh]">
                        <div className="flex-1 overflow-auto p-2 space-y-6">
                             
                             {/* Status Header */}
                             <div className="bg-blue-50 border border-blue-100 p-4 rounded-lg flex flex-col md:flex-row justify-between items-center gap-4">
                                <div>
                                    <p className="text-xs uppercase font-bold text-blue-500 mb-1">Localização Atual do Processo</p>
                                    <div className="flex items-center gap-2 text-gray-800 text-lg font-medium">
                                        <BuildingIcon />
                                        <span>{selectedProtocol.destination.department}</span>
                                        <ArrowRight size={16} className="text-gray-400"/>
                                        <UserIcon size={18} />
                                        <span>{selectedProtocol.destination.employeeName}</span>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <span className={`px-3 py-1 rounded-full text-sm font-bold border ${
                                            selectedProtocol.status === 'Pendente' ? 'bg-yellow-100 text-yellow-700 border-yellow-200' :
                                            selectedProtocol.status === 'Concluido' ? 'bg-green-100 text-green-700 border-green-200' :
                                            'bg-blue-100 text-blue-700 border-blue-200'
                                        }`}>
                                            {selectedProtocol.status.toUpperCase()}
                                    </span>
                                </div>
                             </div>

                             {/* Information Summary */}
                             <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm bg-gray-50 p-4 rounded border">
                                <div>
                                    <span className="block text-gray-500 text-xs">Assunto</span>
                                    <p className="font-medium text-gray-900">{selectedProtocol.subject}</p>
                                </div>
                                <div>
                                    <span className="block text-gray-500 text-xs">Remetente Original</span>
                                    <p className="font-medium text-gray-900">{selectedProtocol.origin.name} - {selectedProtocol.origin.employeeName}</p>
                                </div>
                                <div>
                                    <span className="block text-gray-500 text-xs">Data de Entrada</span>
                                    <p className="font-medium text-gray-900">{new Date(selectedProtocol.createdAt).toLocaleDateString()}</p>
                                </div>
                             </div>

                             {/* WORKFLOW ACTIONS AREA */}
                             {selectedProtocol.status !== 'Concluido' && (
                                 <div className="border rounded-lg overflow-hidden shadow-sm bg-white">
                                    <div className="bg-gray-100 p-3 border-b flex gap-1">
                                        <WorkflowTab 
                                            active={activeTab === 'parecer'} 
                                            onClick={() => setActiveTab('parecer')}
                                            icon={<FileText size={16}/>}
                                            label="Dar Parecer"
                                        />
                                        <WorkflowTab 
                                            active={activeTab === 'despacho'} 
                                            onClick={() => setActiveTab('despacho')}
                                            icon={<CheckSquare size={16}/>}
                                            label="Dar Despacho"
                                        />
                                        <WorkflowTab 
                                            active={activeTab === 'encaminhar'} 
                                            onClick={() => setActiveTab('encaminhar')}
                                            icon={<Send size={16}/>}
                                            label="Encaminhar"
                                        />
                                        <div className="flex-1"></div>
                                        <button onClick={handleConclude} className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm font-bold flex items-center gap-2">
                                            <FileCheck size={16}/> Encerrar Processo
                                        </button>
                                    </div>
                                    
                                    {activeTab && (
                                        <div className="p-6 bg-white animate-fade-in">
                                            <h4 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                                                {activeTab === 'parecer' && 'Novo Parecer Técnico'}
                                                {activeTab === 'despacho' && 'Novo Despacho Administrativo'}
                                                {activeTab === 'encaminhar' && 'Encaminhar Documento'}
                                            </h4>

                                            {activeTab === 'encaminhar' && (
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                                    <div>
                                                        <label className="block text-xs font-bold text-gray-600 mb-1">Departamento Destino</label>
                                                        <select 
                                                            className="w-full border rounded p-2"
                                                            value={forwardDept}
                                                            onChange={e => setForwardDept(e.target.value)}
                                                        >
                                                            <option value="">Selecione...</option>
                                                            {departments.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
                                                        </select>
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs font-bold text-gray-600 mb-1">Funcionário (Nome)</label>
                                                        <input 
                                                            type="text" 
                                                            className="w-full border rounded p-2" 
                                                            placeholder="Nome do destinatário..."
                                                            value={forwardUser}
                                                            onChange={e => setForwardUser(e.target.value)}
                                                        />
                                                    </div>
                                                </div>
                                            )}

                                            <div className="mb-4">
                                                <label className="block text-xs font-bold text-gray-600 mb-1">
                                                    {activeTab === 'encaminhar' ? 'Observações de Encaminhamento' : 'Conteúdo do Documento'}
                                                </label>
                                                <textarea 
                                                    className="w-full border rounded p-3 h-32 focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                                                    placeholder="Digite aqui..."
                                                    value={actionText}
                                                    onChange={e => setActionText(e.target.value)}
                                                ></textarea>
                                            </div>

                                            <div className="flex justify-end gap-3">
                                                <button onClick={() => {setActiveTab(null); setActionText('')}} className="px-4 py-2 border rounded text-gray-600 hover:bg-gray-50">Cancelar</button>
                                                <button onClick={handleExecuteAction} className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 font-bold shadow">
                                                    Salvar e Confirmar
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                    {!activeTab && (
                                        <div className="p-8 text-center text-gray-400 italic bg-gray-50">
                                            Selecione uma ação acima para interagir com o processo.
                                        </div>
                                    )}
                                 </div>
                             )}

                             {/* TRACKING TIMELINE */}
                             <div className="pt-4">
                                <h3 className="font-bold text-gray-800 mb-6 flex items-center gap-2 border-b pb-2">
                                    <Clock size={20} className="text-gray-400"/> Rastreamento do Processo (Percurso)
                                </h3>
                                <div className="ml-2 pl-6 border-l-2 border-gray-200 space-y-8 pb-8">
                                    {selectedProtocol.history?.slice().reverse().map((event, idx) => (
                                        <div key={idx} className="relative">
                                            {/* Dot */}
                                            <div className={`absolute -left-[31px] top-1 w-4 h-4 rounded-full border-2 border-white shadow-sm ${
                                                event.actionType === 'Criação' ? 'bg-green-500' :
                                                event.actionType === 'Conclusão' ? 'bg-gray-800' :
                                                event.actionType === 'Encaminhamento' ? 'bg-orange-500' :
                                                'bg-blue-500'
                                            }`}></div>
                                            
                                            {/* Card */}
                                            <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm hover:shadow-md transition">
                                                <div className="flex flex-col md:flex-row justify-between mb-2">
                                                    <span className={`font-bold text-sm px-2 py-0.5 rounded w-fit ${
                                                        event.actionType === 'Encaminhamento' ? 'bg-orange-100 text-orange-700' : 
                                                        event.actionType === 'Conclusão' ? 'bg-gray-200 text-gray-700' :
                                                        'bg-blue-100 text-blue-700'
                                                    }`}>
                                                        {event.actionType.toUpperCase()}
                                                    </span>
                                                    <span className="text-xs text-gray-400 mt-1 md:mt-0">{new Date(event.date).toLocaleString()}</span>
                                                </div>
                                                
                                                <p className="text-gray-700 text-sm mb-3 whitespace-pre-wrap">{event.description}</p>
                                                
                                                <div className="flex items-center gap-4 text-xs text-gray-500 border-t pt-2 bg-gray-50 -mx-4 -mb-4 p-2 rounded-b-lg">
                                                    <div className="flex items-center gap-1 pl-2">
                                                        <UserIcon size={12}/> {event.user}
                                                    </div>
                                                    <div className="flex items-center gap-1">
                                                        <BuildingIcon size={12}/> {event.department}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                             </div>

                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
};

const WorkflowTab = ({ active, onClick, icon, label }: any) => (
    <button 
        onClick={onClick}
        className={`px-4 py-2 rounded-t-lg flex items-center gap-2 text-sm font-medium transition-all ${
            active 
            ? 'bg-white text-blue-600 border-t-2 border-blue-600 shadow-sm' 
            : 'text-gray-600 hover:bg-gray-200 hover:text-gray-800'
        }`}
    >
        {icon} {label}
    </button>
);

const BuildingIcon = ({size = 18}: {size?: number}) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="2" width="16" height="20" rx="2" ry="2"></rect><line x1="9" y1="22" x2="9" y2="2"></line><path d="M5 12h4"></path><path d="M5 16h4"></path><path d="M5 8h4"></path></svg>
);