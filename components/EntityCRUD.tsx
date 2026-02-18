import React, { useState, useEffect } from 'react';
import { Plus, Search, Pencil, Trash, Save, RefreshCw } from 'lucide-react';
import { MockService } from '../services/mockService';
import { Modal } from './Modal';

export interface FieldConfig {
  name: string;
  label: string;
  type: 'text' | 'email' | 'tel' | 'select' | 'checkbox' | 'file';
  options?: { label: string; value: string }[]; // For selects
  required?: boolean;
  placeholder?: string;
  width?: 'full' | 'half';
  dynamicOptions?: () => { label: string; value: string }[]; // For dynamic selects like Delegation list
}

export interface EntityCRUDProps {
  title: string;
  storageKey: string;
  fields: FieldConfig[];
  columns: { key: string; label: string }[]; // Keys to display in table
  onClose: () => void;
}

export const EntityCRUD: React.FC<EntityCRUDProps> = ({ title, storageKey, fields, columns, onClose }) => {
  const [items, setItems] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState<any>({});
  const [processedFields, setProcessedFields] = useState<FieldConfig[]>(fields);

  useEffect(() => {
    loadItems();
    // Resolve dynamic options
    const newFields = fields.map(f => {
      if (f.dynamicOptions) {
        return { ...f, options: f.dynamicOptions() };
      }
      return f;
    });
    setProcessedFields(newFields);
  }, [storageKey, isFormOpen]); // Reload options when form opens

  const loadItems = () => {
    const data = MockService.getList(storageKey);
    setItems(data);
  };

  const generatePassword = () => {
      const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%";
      let pass = "";
      for (let i = 0; i < 10; i++) {
          pass += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      return pass;
  };

  const handleSave = () => {
    // Basic validation
    const missing = processedFields.filter(f => f.required && !currentItem[f.name]);
    if (missing.length > 0) {
      alert(`Preencha os campos obrigatórios: ${missing.map(m => m.label).join(', ')}`);
      return;
    }

    const isNew = !currentItem.id;
    const itemToSave = {
      id: currentItem.id || Date.now().toString(),
      ...currentItem
    };
    
    MockService.saveItem(storageKey, itemToSave);

    // Specific logic for Employees: Generate Credentials and Send Email
    if ((title === 'Funcionário' || title === 'Usuário') && isNew) {
       // Only send credentials if it's a new user and has an email
       if (itemToSave.email) {
          const tempPassword = generatePassword();
          
          // Send formatted credential email
          MockService.sendCredentialEmail(itemToSave, tempPassword);
          
          alert(`Usuário criado com sucesso!\n\nUm e-mail com as credenciais foi enviado para ${itemToSave.email}.\n(Simulado no Módulo de E-mail Corporativo)`);
       }
    }

    setIsFormOpen(false);
    loadItems();
    setCurrentItem({});
  };

  const handleDelete = (id: string) => {
    if (confirm('Tem certeza que deseja excluir este registro?')) {
      MockService.deleteItem(storageKey, id);
      loadItems();
    }
  };

  const handleEdit = (item: any) => {
    setCurrentItem(item);
    setIsFormOpen(true);
  };

  const filteredItems = items.filter(item => 
    columns.some(col => 
      String(item[col.key] || '').toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  const handleKeyDown = (e: KeyboardEvent) => {
    if (isFormOpen && e.key === 'Enter') {
      handleSave();
    }
  };

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isFormOpen, currentItem]); // eslint-disable-line

  return (
    <div className="flex flex-col h-[70vh]">
      <div className="flex justify-between items-center mb-6 bg-gray-50 p-4 rounded border">
        <div className="relative w-full max-w-md">
           <input 
             type="text" 
             placeholder={`Pesquisar ${title}...`} 
             className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
             value={searchTerm}
             onChange={e => setSearchTerm(e.target.value)}
           />
           <Search className="absolute left-3 top-2.5 text-gray-400" size={20} />
        </div>
        <div className="flex gap-2">
           <button onClick={loadItems} className="p-2 text-gray-600 hover:bg-gray-200 rounded" title="Atualizar">
              <RefreshCw size={20} />
           </button>
           <button 
             onClick={() => { setCurrentItem({}); setIsFormOpen(true); }}
             className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
           >
             <Plus size={20} /> Novo
           </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto border rounded-lg">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-100 text-gray-600 sticky top-0">
            <tr>
              {columns.map(col => (
                <th key={col.key} className="p-3 font-semibold border-b">{col.label}</th>
              ))}
              <th className="p-3 font-semibold border-b text-right">Ações</th>
            </tr>
          </thead>
          <tbody>
            {filteredItems.length === 0 ? (
               <tr><td colSpan={columns.length + 1} className="p-8 text-center text-gray-400">Nenhum registro encontrado.</td></tr>
            ) : (
               filteredItems.map(item => (
                 <tr key={item.id} className="border-b hover:bg-gray-50">
                    {columns.map(col => (
                      <td key={col.key} className="p-3">
                        {typeof item[col.key] === 'boolean' ? (item[col.key] ? 'Sim' : 'Não') : item[col.key]}
                      </td>
                    ))}
                    <td className="p-3 text-right flex justify-end gap-2">
                      <button onClick={() => handleEdit(item)} className="text-blue-500 hover:bg-blue-50 p-1 rounded"><Pencil size={18}/></button>
                      <button onClick={() => handleDelete(item.id)} className="text-red-500 hover:bg-red-50 p-1 rounded"><Trash size={18}/></button>
                    </td>
                 </tr>
               ))
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex justify-end">
         <button onClick={onClose} className="px-4 py-2 border rounded text-gray-600 hover:bg-gray-100">Fechar (Esc)</button>
      </div>

      {/* Internal Modal for Add/Edit */}
      <Modal 
        isOpen={isFormOpen} 
        onClose={() => setIsFormOpen(false)} 
        title={`${currentItem.id ? 'Editar' : 'Novo'} ${title}`}
        maxWidth="max-w-2xl"
      >
        <div className="space-y-4">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {processedFields.map(field => (
                <div key={field.name} className={`${field.width === 'full' ? 'md:col-span-2' : 'md:col-span-1'}`}>
                  {field.type === 'checkbox' ? (
                     <label className="flex items-center gap-2 cursor-pointer mt-6 p-2 border rounded bg-gray-50">
                        <input 
                          type="checkbox"
                          checked={!!currentItem[field.name]}
                          onChange={e => setCurrentItem({...currentItem, [field.name]: e.target.checked})}
                        />
                        <span className="text-sm font-medium text-gray-700">{field.label}</span>
                     </label>
                  ) : field.type === 'select' ? (
                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{field.label} {field.required && '*'}</label>
                        <select
                          className="w-full border rounded p-2"
                          value={currentItem[field.name] || ''}
                          onChange={e => setCurrentItem({...currentItem, [field.name]: e.target.value})}
                        >
                           <option value="">Selecione...</option>
                           {field.options?.map(opt => (
                             <option key={opt.value} value={opt.value}>{opt.label}</option>
                           ))}
                        </select>
                     </div>
                  ) : field.type === 'file' ? (
                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{field.label}</label>
                        <input 
                           type="file" 
                           className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                        />
                     </div>
                  ) : (
                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{field.label} {field.required && '*'}</label>
                        <input 
                          type={field.type}
                          className="w-full border rounded p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                          placeholder={field.placeholder}
                          value={currentItem[field.name] || ''}
                          onChange={e => setCurrentItem({...currentItem, [field.name]: e.target.value})}
                        />
                     </div>
                  )}
                </div>
              ))}
           </div>
           
           <div className="pt-4 border-t flex justify-end gap-3 mt-6">
              <button onClick={() => setIsFormOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded">Cancelar</button>
              <button onClick={handleSave} className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center gap-2">
                 <Save size={18} /> Salvar (Enter)
              </button>
           </div>
        </div>
      </Modal>
    </div>
  );
};