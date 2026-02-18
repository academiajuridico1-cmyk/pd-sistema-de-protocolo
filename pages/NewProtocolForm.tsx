import React, { useState, useEffect } from 'react';
import { Plus, Search, Trash, Save, Printer, ArrowLeft, Calendar, Send, CheckCircle, FileText } from 'lucide-react';
import { Protocol, ProtocolItem, Entity, Classifier, Delegation, OrganicUnit, Department, User } from '../types';
import { MockService } from '../services/mockService';

interface NewProtocolFormProps {
  onSave: (protocol: Protocol) => void;
  onClose: () => void;
}

const emptyEntity: Entity = {
  id: '',
  type: 'Minha Delegação',
  name: '',
  department: '',
  organicUnit: '',
  employeeName: '',
  address: '',
  isCustomAddress: false,
};

export const NewProtocolForm: React.FC<NewProtocolFormProps> = ({ onSave, onClose }) => {
  const [classifiers, setClassifiers] = useState<Classifier[]>([]);
  const [delegations, setDelegations] = useState<Delegation[]>([]);
  const [organicUnits, setOrganicUnits] = useState<OrganicUnit[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [employees, setEmployees] = useState<User[]>([]);

  const [formData, setFormData] = useState<Partial<Protocol>>({
    date: new Date().toISOString().split('T')[0],
    periodicity: 'Normal',
    status: 'Pendente',
    origin: { ...emptyEntity, type: 'Minha Delegação', name: 'Sede Principal' },
    destination: { ...emptyEntity, type: 'Outra Delegação' },
    items: [],
    subject: '',
    observations: '',
    history: []
  });

  const [newItem, setNewItem] = useState<Partial<ProtocolItem>>({ quantity: 1, value: 0, mustReturn: false, name: '', returnDate: '' });
  const [showReceipt, setShowReceipt] = useState(false);
  const [generatedProtocol, setGeneratedProtocol] = useState<Protocol | null>(null);

  useEffect(() => {
    setClassifiers(MockService.getClassifiers());
    setDelegations(MockService.getDelegations());
    setOrganicUnits(MockService.getOrganicUnits());
    setDepartments(MockService.getDepartments());
    setEmployees(MockService.getUsers());
  }, []);

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && e.ctrlKey && !showReceipt) { 
        handleSubmit();
    }
  };

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
     // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData, showReceipt]);

  const addItem = () => {
    if (!newItem.name) return;
    const item: ProtocolItem = {
      id: Date.now().toString(),
      name: newItem.name || '',
      quantity: newItem.quantity || 1,
      value: newItem.value || 0,
      mustReturn: newItem.mustReturn || false,
      returnDate: newItem.mustReturn ? newItem.returnDate : undefined,
      notes: newItem.notes
    };
    setFormData(prev => ({ ...prev, items: [...(prev.items || []), item] }));
    setNewItem({ quantity: 1, value: 0, mustReturn: false, name: '', returnDate: '' });
  };

  const removeItem = (id: string) => {
    setFormData(prev => ({ ...prev, items: prev.items?.filter(i => i.id !== id) }));
  };

  const handleSubmit = () => {
    if (!formData.subject || !formData.origin?.employeeName) {
      alert("Preencha os campos obrigatórios (*) - Assunto e Funcionário Responsável.");
      return;
    }

    if (!confirm(`Confirma a geração do protocolo e o envio de notificação para ${formData.destination?.employeeName || 'o Destinatário'}?`)) {
        return;
    }

    const protocol: Protocol = {
      id: Date.now().toString(),
      number: `PROT-${new Date().getFullYear()}-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
      createdAt: new Date().toISOString(),
      items: formData.items || [],
      attachments: [],
      ...formData as Protocol,
      history: [
          {
              id: Date.now().toString(),
              date: new Date().toISOString(),
              actionType: 'Criação',
              description: 'Protocolo criado e notificação enviada ao destinatário.',
              user: formData.origin?.employeeName || 'Sistema',
              department: formData.origin?.department || 'Geral'
          }
      ]
    };

    MockService.saveProtocol(protocol);
    MockService.sendNotification('email', protocol.destination.employeeName, `Novo protocolo ${protocol.number} recebido.`);
    
    setGeneratedProtocol(protocol);
    setShowReceipt(true);
  };

  const updateEntity = (side: 'origin' | 'destination', field: keyof Entity, value: any) => {
    setFormData(prev => ({
      ...prev,
      [side]: { ...prev[side] as Entity, [field]: value }
    }));
  };

  const handleAddAuxEntity = (type: 'delegation' | 'organic' | 'dept' | 'employee', side: 'origin' | 'destination') => {
      const label = type === 'delegation' ? 'Delegação' : type === 'organic' ? 'Unidade Orgânica' : type === 'dept' ? 'Departamento' : 'Funcionário';
      const name = window.prompt(`Adicionar Novo(a) ${label}:`);
      if (!name) return;

      const id = Date.now().toString();

      if (type === 'delegation') {
          const newDel = { id, name, address: 'Novo Endereço' };
          MockService.saveItem(MockService.KEYS.DELEGATIONS, newDel);
          setDelegations(prev => [...prev, newDel]);
          updateEntity(side, 'name', name);
      } else if (type === 'organic') {
          const newOrg = { id, name };
          MockService.saveItem(MockService.KEYS.ORGANIC_UNITS, newOrg);
          setOrganicUnits(prev => [...prev, newOrg]);
          updateEntity(side, 'organicUnit', name);
      } else if (type === 'dept') {
          const newDept = { id, name, delegationId: '', organicUnitId: '', managerName: '' };
          MockService.saveItem(MockService.KEYS.DEPARTMENTS, newDept);
          setDepartments(prev => [...prev, newDept]);
          updateEntity(side, 'department', name);
      } else if (type === 'employee') {
          const newUser = { id, name, email: '', whatsapp: '', role: 'User', hasAccess: false };
          MockService.saveItem(MockService.KEYS.USERS, newUser as any);
          setEmployees(prev => [...prev, newUser as any]);
          updateEntity(side, 'employeeName', name);
      }
  };

  if (showReceipt && generatedProtocol) {
    return (
      <div className="flex flex-col h-full bg-gray-100">
        <div className="bg-white p-4 border-b flex justify-between items-center no-print shadow-md sticky top-0 z-10">
            <div className="flex items-center gap-3">
                 <div className="bg-green-100 p-2 rounded-full text-green-600">
                    <CheckCircle size={24} />
                 </div>
                 <div>
                    <h2 className="text-lg font-bold text-gray-800">Protocolo Gerado com Sucesso!</h2>
                    <p className="text-sm text-gray-500">O destinatário foi notificado.</p>
                 </div>
            </div>
            <div className="flex gap-3">
                <button onClick={() => window.print()} className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 shadow font-medium transition">
                    <Printer size={18} /> Imprimir / Salvar PDF
                </button>
                <button 
                  onClick={() => { setShowReceipt(false); onSave(generatedProtocol); onClose(); }} 
                  className="px-6 py-2 bg-gray-800 text-white rounded hover:bg-gray-900 flex items-center gap-2 shadow font-medium transition"
                >
                    <ArrowLeft size={18} /> Voltar ao Painel
                </button>
            </div>
        </div>
        
        <div className="flex-1 overflow-auto p-8 flex justify-center" id="receipt-area">
            {/* A4 Paper Dimensions: 210mm width. Using standard padding. */}
            <div className="bg-white p-[15mm] w-[210mm] min-h-[297mm] shadow-2xl print:shadow-none print:w-full print:min-h-0 print:m-0 text-black">
                
                {/* Receipt Header */}
                <div className="border-b-2 border-black pb-4 mb-6 flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 border-2 border-black flex items-center justify-center text-2xl font-bold bg-gray-100">
                            PD
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold uppercase tracking-wider">{generatedProtocol.origin.name}</h1>
                            <p className="text-sm uppercase font-semibold text-gray-600">Comprovante de Protocolo de Documentos</p>
                        </div>
                    </div>
                    <div className="text-right">
                         <div className="inline-block border-2 border-black p-2 bg-gray-50">
                            <p className="text-xs uppercase font-bold text-gray-500">Número do Protocolo</p>
                            <p className="text-2xl font-mono font-bold tracking-widest">{generatedProtocol.number}</p>
                         </div>
                         <p className="text-xs mt-1">Data: {new Date(generatedProtocol.createdAt).toLocaleDateString()} {new Date(generatedProtocol.createdAt).toLocaleTimeString()}</p>
                    </div>
                </div>
                
                {/* Entities */}
                <div className="grid grid-cols-2 gap-8 mb-8 border border-black">
                    <div className="p-4 border-r border-black">
                        <h3 className="font-bold text-sm uppercase mb-3 bg-gray-100 p-1 border-b border-black">Origem / Remetente</h3>
                        <div className="space-y-2 text-sm">
                            <div className="grid grid-cols-3"><span className="font-semibold">Responsável:</span> <span className="col-span-2">{generatedProtocol.origin.employeeName}</span></div>
                            <div className="grid grid-cols-3"><span className="font-semibold">Departamento:</span> <span className="col-span-2">{generatedProtocol.origin.department}</span></div>
                            <div className="grid grid-cols-3"><span className="font-semibold">Unidade:</span> <span className="col-span-2">{generatedProtocol.origin.organicUnit}</span></div>
                        </div>
                    </div>
                    <div className="p-4">
                        <h3 className="font-bold text-sm uppercase mb-3 bg-gray-100 p-1 border-b border-black">Destino / Destinatário</h3>
                        <div className="space-y-2 text-sm">
                            <div className="grid grid-cols-3"><span className="font-semibold">Responsável:</span> <span className="col-span-2">{generatedProtocol.destination.employeeName}</span></div>
                            <div className="grid grid-cols-3"><span className="font-semibold">Departamento:</span> <span className="col-span-2">{generatedProtocol.destination.department}</span></div>
                            <div className="grid grid-cols-3"><span className="font-semibold">Instituição:</span> <span className="col-span-2">{generatedProtocol.destination.name}</span></div>
                            <div className="grid grid-cols-3"><span className="font-semibold">Endereço:</span> <span className="col-span-2 text-xs">{generatedProtocol.destination.isCustomAddress ? generatedProtocol.destination.address : 'Endereço padrão cadastrado'}</span></div>
                        </div>
                    </div>
                </div>

                {/* Subject and Details */}
                <div className="mb-6">
                    <div className="border border-black p-4 bg-gray-50 mb-4">
                        <p className="text-xs font-bold uppercase text-gray-500 mb-1">Assunto do Documento</p>
                        <p className="text-lg font-semibold leading-tight">{generatedProtocol.subject}</p>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-4 text-sm border-b border-black pb-4">
                        <div>
                            <span className="font-bold block text-xs uppercase text-gray-500">Data de Emissão</span>
                            <span>{new Date(generatedProtocol.date).toLocaleDateString()}</span>
                        </div>
                        <div>
                            <span className="font-bold block text-xs uppercase text-gray-500">Prioridade</span>
                            <span>{generatedProtocol.periodicity}</span>
                        </div>
                        <div>
                            <span className="font-bold block text-xs uppercase text-gray-500">Status Inicial</span>
                            <span>{generatedProtocol.status}</span>
                        </div>
                    </div>
                </div>

                {/* Items Table */}
                <div className="mb-8">
                    <h3 className="font-bold text-sm uppercase mb-2">Itens Relacionados</h3>
                    <table className="w-full text-sm border border-black border-collapse">
                        <thead>
                            <tr className="bg-gray-200">
                                <th className="border border-black p-2 text-center w-12">#</th>
                                <th className="border border-black p-2 text-left">Descrição do Item</th>
                                <th className="border border-black p-2 text-center w-16">Qtd</th>
                                <th className="border border-black p-2 text-left">Observações</th>
                                <th className="border border-black p-2 text-center w-24">Retorno</th>
                            </tr>
                        </thead>
                        <tbody>
                            {generatedProtocol.items.length === 0 && <tr><td colSpan={5} className="p-3 border border-black text-center italic">Apenas documento principal.</td></tr>}
                            {generatedProtocol.items.map((item, idx) => (
                                <tr key={idx}>
                                    <td className="border border-black p-2 text-center">{idx + 1}</td>
                                    <td className="border border-black p-2">{item.name}</td>
                                    <td className="border border-black p-2 text-center">{item.quantity}</td>
                                    <td className="border border-black p-2">{item.notes || '-'}</td>
                                    <td className="border border-black p-2 text-center text-xs">
                                        {item.mustReturn ? (item.returnDate ? new Date(item.returnDate).toLocaleDateString() : 'Sim') : 'Não'}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {generatedProtocol.observations && (
                    <div className="mb-8 border border-black p-3 text-sm">
                        <p className="font-bold text-xs uppercase mb-1">Observações Adicionais:</p>
                        <p>{generatedProtocol.observations}</p>
                    </div>
                )}

                {/* Signatures */}
                <div className="mt-auto pt-12">
                    <div className="flex justify-between gap-16">
                        <div className="flex-1 text-center">
                            <div className="border-b border-black mb-2 h-8"></div>
                            <p className="font-bold text-sm">{generatedProtocol.origin.employeeName}</p>
                            <p className="text-xs uppercase text-gray-500">Assinatura do Remetente</p>
                        </div>
                        <div className="flex-1 text-center">
                            <div className="border-b border-black mb-2 h-8"></div>
                            <p className="font-bold text-sm">RECEBIDO EM: ____/____/_______</p>
                            <p className="text-xs uppercase text-gray-500">Assinatura do Destinatário</p>
                        </div>
                    </div>
                    
                    <div className="mt-12 text-center">
                        <p className="text-[10px] text-gray-500 border-t pt-2">
                            Documento gerado eletronicamente pelo sistema PD - Protocolo Digital. 
                            Autenticidade pode ser verificada pelo número {generatedProtocol.number}.
                        </p>
                    </div>
                </div>
            </div>
        </div>
      </div>
    );
  }

  const renderEntitySelect = (side: 'origin' | 'destination', label: string, field: keyof Entity, list: any[], allowAdd: boolean, addType?: any) => (
      <div className="mb-3">
          <label className="block text-gray-600 text-xs mb-1 font-medium">{label}</label>
          <div className="flex gap-2">
              <select 
                className="w-full border border-gray-300 rounded p-2 bg-white focus:ring-2 focus:ring-blue-500 outline-none transition"
                value={formData[side]?.[field] as string}
                onChange={e => updateEntity(side, field, e.target.value)}
              >
                  <option value="">Selecione...</option>
                  {list.map(item => (
                      <option key={item.id} value={item.name}>{item.name}</option>
                  ))}
              </select>
              {allowAdd && (
                  <button onClick={() => handleAddAuxEntity(addType, side)} className="p-2 bg-blue-100 text-blue-600 rounded hover:bg-blue-200 transition" title="Adicionar Novo">
                      <Plus size={18}/>
                  </button>
              )}
          </div>
      </div>
  );

  return (
    <div className="space-y-6 text-sm">
        {/* Header Information */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-gray-50 p-4 rounded border">
             <div>
                <label className="block text-gray-600 mb-1">Número (Auto)</label>
                <input type="text" disabled value="Gerado ao Salvar" className="w-full bg-gray-200 border rounded p-2 text-gray-500" />
             </div>
             <div>
                <label className="block text-gray-600 mb-1">Data</label>
                <input type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="w-full border rounded p-2" />
             </div>
             <div>
                <label className="block text-gray-600 mb-1">Periodicidade</label>
                <select value={formData.periodicity} onChange={e => setFormData({...formData, periodicity: e.target.value as any})} className="w-full border rounded p-2">
                    <option>Normal</option>
                    <option>Urgente</option>
                </select>
             </div>
             <div>
                <label className="block text-gray-600 mb-1">Classificador</label>
                <select className="w-full border rounded p-2">
                    <option value="">Selecione...</option>
                    {classifiers.map(c => <option key={c.id} value={c.code}>{c.code} - {c.subject}</option>)}
                </select>
             </div>
        </div>

        <div className="mb-4">
             <label className="block text-gray-700 font-bold mb-1">Assunto *</label>
             <input type="text" value={formData.subject} onChange={e => setFormData({...formData, subject: e.target.value})} className="w-full border rounded p-2 border-blue-200 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Resumo do assunto do documento..." />
        </div>

        {/* Split View: Origin vs Destination */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Origin */}
            <div className="border rounded-lg p-5 bg-white shadow-sm border-l-4 border-l-blue-500">
                <h3 className="font-bold text-gray-800 border-b pb-2 mb-4">Origem / Remetente</h3>
                
                <div className="flex gap-4 mb-4">
                    <label className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-gray-50">
                        <input type="radio" name="originType" checked={formData.origin?.type === 'Minha Delegação'} onChange={() => updateEntity('origin', 'type', 'Minha Delegação')} />
                        Minha Delegação
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-gray-50">
                        <input type="radio" name="originType" checked={formData.origin?.type === 'Outra Delegação'} onChange={() => updateEntity('origin', 'type', 'Outra Delegação')} />
                        Outra
                    </label>
                </div>

                <div className="space-y-3">
                    {formData.origin?.type === 'Outra Delegação' ? (
                        renderEntitySelect('origin', 'Empresa / Delegação', 'name', delegations, true, 'delegation')
                    ) : (
                        renderEntitySelect('origin', 'Minha Delegação', 'name', delegations, false, undefined)
                    )}

                    {renderEntitySelect('origin', 'Unidade Orgânica', 'organicUnit', organicUnits, formData.origin?.type === 'Outra Delegação', 'organic')}
                    {renderEntitySelect('origin', 'Departamento', 'department', departments, formData.origin?.type === 'Outra Delegação', 'dept')}
                    {renderEntitySelect('origin', 'Funcionário Responsável *', 'employeeName', employees, formData.origin?.type === 'Outra Delegação', 'employee')}
                </div>
            </div>

            {/* Destination */}
            <div className="border rounded-lg p-5 bg-white shadow-sm border-l-4 border-l-orange-500">
                <h3 className="font-bold text-gray-800 border-b pb-2 mb-4">Destino (Destinatário)</h3>
                
                <div className="flex gap-4 mb-4">
                    <label className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-gray-50">
                        <input type="radio" name="destType" checked={formData.destination?.type === 'Minha Delegação'} onChange={() => updateEntity('destination', 'type', 'Minha Delegação')} />
                        Minha Delegação
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-gray-50">
                        <input type="radio" name="destType" checked={formData.destination?.type === 'Outra Delegação'} onChange={() => updateEntity('destination', 'type', 'Outra Delegação')} />
                        Outra
                    </label>
                </div>

                <div className="space-y-3">
                     {formData.destination?.type === 'Outra Delegação' ? (
                        renderEntitySelect('destination', 'Empresa / Delegação', 'name', delegations, true, 'delegation')
                    ) : (
                        renderEntitySelect('destination', 'Minha Delegação', 'name', delegations, false, undefined)
                    )}

                    {renderEntitySelect('destination', 'Unidade Orgânica', 'organicUnit', organicUnits, formData.destination?.type === 'Outra Delegação', 'organic')}
                    {renderEntitySelect('destination', 'Departamento', 'department', departments, formData.destination?.type === 'Outra Delegação', 'dept')}
                    {renderEntitySelect('destination', 'Funcionário Responsável', 'employeeName', employees, formData.destination?.type === 'Outra Delegação', 'employee')}
                    
                    <div className="mt-4 bg-orange-50 p-3 rounded border border-orange-100">
                        <label className="flex items-center gap-2 text-xs cursor-pointer mb-2 font-bold text-orange-800">
                            <input type="checkbox" checked={!formData.destination?.isCustomAddress} onChange={e => updateEntity('destination', 'isCustomAddress', !e.target.checked)} />
                            Usar endereço padrão da instituição
                        </label>
                        {formData.destination?.isCustomAddress && (
                            <textarea className="w-full border rounded p-2 text-xs h-16" placeholder="Digite o endereço específico de entrega..." value={formData.destination?.address} onChange={e => updateEntity('destination', 'address', e.target.value)}></textarea>
                        )}
                    </div>
                </div>
            </div>
        </div>

        {/* Items Section */}
        <div className="border rounded-lg p-4 bg-white shadow-sm">
            <h3 className="font-bold text-gray-700 border-b pb-2 mb-4">Itens do Protocolo ({formData.items?.length})</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end mb-4 bg-gray-50 p-4 rounded border">
                <div className="md:col-span-3">
                    <label className="block text-xs mb-1 font-medium">Nome do Item *</label>
                    <input type="text" className="w-full border rounded p-2" placeholder="Ex: Ofício 123/2026..." value={newItem.name} onChange={e => setNewItem({...newItem, name: e.target.value})} />
                </div>
                <div className="md:col-span-1">
                    <label className="block text-xs mb-1 font-medium">Qtd</label>
                    <input type="number" min="1" className="w-full border rounded p-2" value={newItem.quantity} onChange={e => setNewItem({...newItem, quantity: parseInt(e.target.value)})} />
                </div>
                <div className="md:col-span-2">
                    <label className="block text-xs mb-1 font-medium">Valor R$</label>
                    <input type="number" step="0.01" className="w-full border rounded p-2" value={newItem.value} onChange={e => setNewItem({...newItem, value: parseFloat(e.target.value)})} />
                </div>
                <div className="md:col-span-2">
                    <label className="block text-xs mb-1 font-medium">Ref/Obs</label>
                    <input type="text" className="w-full border rounded p-2" value={newItem.notes} onChange={e => setNewItem({...newItem, notes: e.target.value})} placeholder="Mês/Ano" />
                </div>
                <div className="md:col-span-3">
                     <div className="bg-white border rounded p-2">
                         <label className="flex items-center gap-1 text-xs cursor-pointer mb-1 font-bold">
                            <input type="checkbox" checked={newItem.mustReturn} onChange={e => setNewItem({...newItem, mustReturn: e.target.checked})} />
                            Item deve Retornar?
                         </label>
                         {newItem.mustReturn && (
                             <div className="flex items-center gap-2 mt-1 animate-fade-in">
                                 <Calendar size={14} className="text-blue-500"/>
                                 <input 
                                    type="date" 
                                    className="border rounded p-1 text-xs w-full bg-blue-50" 
                                    value={newItem.returnDate}
                                    onChange={e => setNewItem({...newItem, returnDate: e.target.value})}
                                 />
                             </div>
                         )}
                     </div>
                </div>
                <div className="md:col-span-1">
                    <button 
                        disabled={!newItem.name}
                        onClick={addItem} 
                        className={`w-full text-white p-2 rounded h-[40px] flex items-center justify-center transition ${!newItem.name ? 'bg-gray-300 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}
                        title={!newItem.name ? 'Preencha o nome do item' : 'Adicionar Item'}
                    >
                        <Plus size={20}/>
                    </button>
                </div>
            </div>

            <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-gray-100 text-gray-600">
                    <tr>
                        <th className="p-2 border-b">Item</th>
                        <th className="p-2 border-b">Qtd</th>
                        <th className="p-2 border-b">Valor</th>
                        <th className="p-2 border-b">Retornável</th>
                        <th className="p-2 border-b">Obs</th>
                        <th className="p-2 text-right border-b">Ação</th>
                    </tr>
                </thead>
                <tbody>
                    {formData.items?.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-gray-400 italic">Nenhum item adicionado ao protocolo ainda.</td></tr>}
                    {formData.items?.map(item => (
                        <tr key={item.id} className="border-b hover:bg-gray-50">
                            <td className="p-2 font-medium">{item.name}</td>
                            <td className="p-2">{item.quantity}</td>
                            <td className="p-2">R$ {item.value}</td>
                            <td className="p-2">
                                {item.mustReturn ? (
                                    <span className="text-orange-600 font-bold bg-orange-50 px-2 py-1 rounded border border-orange-100 flex items-center gap-1 w-fit">
                                        <Calendar size={12}/> {item.returnDate ? new Date(item.returnDate).toLocaleDateString() : 'Sim'}
                                    </span>
                                ) : <span className="text-gray-400">Não</span>}
                            </td>
                            <td className="p-2">{item.notes}</td>
                            <td className="p-2 text-right">
                                <button onClick={() => removeItem(item.id)} className="text-red-500 hover:bg-red-50 p-1 rounded transition"><Trash size={16}/></button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>

        {/* Observations & Attachments */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                 <label className="block text-gray-700 font-bold mb-1">Observações Gerais</label>
                 <textarea className="w-full border rounded p-2 h-24 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Observações que serão impressas no protocolo..." value={formData.observations} onChange={e => setFormData({...formData, observations: e.target.value})}></textarea>
            </div>
            <div>
                 <label className="block text-gray-700 font-bold mb-1">Anexos (PDF)</label>
                 <div className="border-2 border-dashed border-gray-300 rounded p-6 flex flex-col items-center justify-center text-gray-500 bg-gray-50 h-24 hover:bg-blue-50 hover:border-blue-400 transition cursor-pointer">
                    <p className="text-xs font-medium">Clique para selecionar arquivos</p>
                    <input type="file" className="mt-2 text-xs" accept=".pdf" multiple />
                 </div>
            </div>
        </div>

        <div className="flex justify-end gap-4 pt-4 border-t">
            <button onClick={onClose} className="px-6 py-3 border rounded text-gray-600 hover:bg-gray-50 font-medium">Cancelar (Esc)</button>
            <button onClick={handleSubmit} className="px-8 py-3 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center gap-2 font-bold shadow-lg transform transition hover:-translate-y-0.5">
                <Save size={18} /> Gerar e Enviar Protocolo (Enter)
            </button>
        </div>
    </div>
  );
};