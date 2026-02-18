import React, { useState, useEffect } from 'react';
import { Mail, Inbox, Send, Trash2, Star, Search, RefreshCw, MoreVertical, Paperclip, Reply, ChevronLeft, ChevronRight, AlertCircle, FileText } from 'lucide-react';
import { Notification } from '../types';
import { MockService } from '../services/mockService';
import { Modal } from '../components/Modal';

export const RHEmailSystem: React.FC = () => {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [selectedEmail, setSelectedEmail] = useState<Notification | null>(null);
    const [currentFolder, setCurrentFolder] = useState<'inbox' | 'sent' | 'trash'>('inbox');
    const [searchTerm, setSearchTerm] = useState('');

    // Composition State
    const [isComposeOpen, setIsComposeOpen] = useState(false);
    const [composeTo, setComposeTo] = useState('');
    const [composeSubject, setComposeSubject] = useState('');
    const [composeMessage, setComposeMessage] = useState('');

    useEffect(() => {
        loadEmails();
        // Poll for new emails every 10 seconds to simulate real-time
        const interval = setInterval(loadEmails, 10000);
        return () => clearInterval(interval);
    }, []);

    const loadEmails = () => {
        const all = MockService.getNotifications();
        // Filter locally for now since mock service stores all in one list
        // In a real app, folders would be handled by backend
        setNotifications(all);
    };

    const handleSelectEmail = (email: Notification) => {
        setSelectedEmail(email);
        if (!email.read) {
            MockService.markNotificationAsRead(email.id);
            // Update local state to reflect read status
            setNotifications(prev => prev.map(n => n.id === email.id ? { ...n, read: true } : n));
        }
    };

    const getFilteredEmails = () => {
        let filtered = notifications.filter(n => {
            if (currentFolder === 'inbox') return n.folder !== 'sent' && n.folder !== 'trash';
            return n.folder === currentFolder;
        });

        if (searchTerm) {
            filtered = filtered.filter(n => 
                n.subject.toLowerCase().includes(searchTerm.toLowerCase()) || 
                n.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
                n.from.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }
        return filtered;
    };

    const handleSendEmail = () => {
        if (!composeTo || !composeSubject || !composeMessage) {
            alert('Preencha todos os campos!');
            return;
        }

        MockService.sendUserEmail(composeTo, composeSubject, composeMessage);
        
        setIsComposeOpen(false);
        setComposeTo('');
        setComposeSubject('');
        setComposeMessage('');
        
        // Refresh emails to show in Sent if we were in Sent folder, or just generally refresh
        loadEmails();
        alert('Mensagem enviada com sucesso!');
    };

    const handleDeleteEmail = () => {
        if (selectedEmail) {
            if (confirm('Mover para lixeira?')) {
                MockService.moveNotificationToTrash(selectedEmail.id);
                loadEmails();
                setSelectedEmail(null);
            }
        }
    };

    const handleReply = () => {
        if (selectedEmail) {
            setComposeTo(selectedEmail.from.includes('<') ? selectedEmail.from.split('<')[1].replace('>', '') : selectedEmail.from);
            setComposeSubject(`Re: ${selectedEmail.subject}`);
            setComposeMessage(`\n\n\n--- Em ${new Date(selectedEmail.date).toLocaleString()}, ${selectedEmail.from} escreveu: ---\n${selectedEmail.message}`);
            setIsComposeOpen(true);
        }
    };

    const unreadCount = notifications.filter(n => !n.read && n.folder !== 'sent' && n.folder !== 'trash').length;

    const filteredEmails = getFilteredEmails();

    return (
        <div className="flex h-[calc(100vh-8rem)] bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            {/* Sidebar */}
            <div className="w-64 bg-gray-50 border-r flex flex-col">
                <div className="p-4">
                    <button 
                        onClick={() => {
                            setComposeTo('');
                            setComposeSubject('');
                            setComposeMessage('');
                            setIsComposeOpen(true);
                        }}
                        className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold shadow hover:bg-blue-700 transition flex items-center justify-center gap-2"
                    >
                        <Mail size={18} /> Nova Mensagem
                    </button>
                </div>
                
                <nav className="flex-1 overflow-y-auto px-2 space-y-1">
                    <SidebarItem 
                        icon={<Inbox size={18}/>} 
                        label="Caixa de Entrada" 
                        count={unreadCount > 0 ? unreadCount : undefined} 
                        active={currentFolder === 'inbox'} 
                        onClick={() => { setCurrentFolder('inbox'); setSelectedEmail(null); }}
                    />
                    <SidebarItem 
                        icon={<Send size={18}/>} 
                        label="Enviados" 
                        active={currentFolder === 'sent'} 
                        onClick={() => { setCurrentFolder('sent'); setSelectedEmail(null); }}
                    />
                    <SidebarItem 
                        icon={<Trash2 size={18}/>} 
                        label="Lixeira" 
                        active={currentFolder === 'trash'} 
                        onClick={() => { setCurrentFolder('trash'); setSelectedEmail(null); }}
                    />
                </nav>

                <div className="p-4 border-t text-xs text-gray-500 text-center">
                    <p>pd Email System v1.0</p>
                    <p>Espaço Livre: 98%</p>
                </div>
            </div>

            {/* Email List */}
            <div className={`${selectedEmail ? 'hidden lg:block' : 'block'} w-full lg:w-96 border-r flex flex-col bg-white`}>
                {/* Search Bar */}
                <div className="p-3 border-b flex items-center gap-2">
                    <div className="relative flex-1">
                        <input 
                            type="text" 
                            placeholder="Pesquisar..." 
                            className="w-full pl-8 pr-3 py-2 bg-gray-100 border-transparent focus:bg-white focus:ring-2 focus:ring-blue-500 rounded-lg text-sm outline-none transition"
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                        <Search className="absolute left-2.5 top-2.5 text-gray-400" size={16} />
                    </div>
                    <button onClick={loadEmails} className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg" title="Atualizar">
                        <RefreshCw size={18} />
                    </button>
                </div>

                {/* List */}
                <div className="flex-1 overflow-y-auto">
                    {filteredEmails.length === 0 ? (
                        <div className="p-8 text-center text-gray-400">
                            <Inbox size={48} className="mx-auto mb-2 opacity-20" />
                            <p className="text-sm">Nenhuma mensagem encontrada.</p>
                        </div>
                    ) : (
                        filteredEmails.map(email => (
                            <div 
                                key={email.id} 
                                onClick={() => handleSelectEmail(email)}
                                className={`p-4 border-b cursor-pointer hover:bg-gray-50 transition relative ${selectedEmail?.id === email.id ? 'bg-blue-50 border-l-4 border-l-blue-600' : 'border-l-4 border-l-transparent'} ${!email.read ? 'bg-white' : 'bg-gray-50/50'}`}
                            >
                                <div className="flex justify-between items-start mb-1">
                                    <h4 className={`text-sm truncate pr-2 ${!email.read ? 'font-bold text-gray-900' : 'font-medium text-gray-700'}`}>
                                        {email.from}
                                    </h4>
                                    <span className="text-[10px] text-gray-400 whitespace-nowrap">
                                        {new Date(email.date).toLocaleDateString(undefined, {day: '2-digit', month: 'short'})}
                                    </span>
                                </div>
                                <h5 className={`text-xs mb-1 truncate ${!email.read ? 'font-bold text-gray-800' : 'text-gray-600'}`}>
                                    {email.subject}
                                </h5>
                                <p className="text-xs text-gray-500 line-clamp-2">
                                    {email.message}
                                </p>
                                {!email.read && (
                                    <div className="absolute right-4 top-10 w-2 h-2 bg-blue-600 rounded-full"></div>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Email Content (Detail) */}
            <div className={`${!selectedEmail ? 'hidden lg:flex' : 'flex'} flex-1 flex-col bg-white h-full relative z-10 lg:static`}>
                {selectedEmail ? (
                    <>
                        {/* Header Actions */}
                        <div className="h-16 border-b flex items-center justify-between px-6 bg-white">
                            <div className="flex items-center gap-3">
                                <button onClick={() => setSelectedEmail(null)} className="lg:hidden p-2 -ml-2 text-gray-500 hover:bg-gray-100 rounded-full">
                                    <ChevronLeft size={20} />
                                </button>
                                <div className="flex gap-2">
                                    <button 
                                        onClick={handleDeleteEmail}
                                        className="p-2 text-gray-500 hover:bg-gray-100 rounded-full" title="Excluir"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button className="p-2 text-gray-400 hover:bg-gray-100 rounded-full">
                                    <ChevronLeft size={18} />
                                </button>
                                <button className="p-2 text-gray-400 hover:bg-gray-100 rounded-full">
                                    <ChevronRight size={18} />
                                </button>
                            </div>
                        </div>

                        {/* Message Header */}
                        <div className="p-6 pb-2">
                            <div className="flex justify-between items-start mb-4">
                                <h2 className="text-xl font-bold text-gray-800 leading-snug">{selectedEmail.subject}</h2>
                                <div className="flex items-center gap-2">
                                    <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs font-mono">Inbox</span>
                                    <button className="text-gray-400 hover:text-yellow-400">
                                        <Star size={20} />
                                    </button>
                                </div>
                            </div>
                            
                            <div className="flex items-center gap-4 mb-6">
                                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 font-bold text-sm">
                                    {selectedEmail.from.substring(0, 2).toUpperCase()}
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-bold text-gray-900">{selectedEmail.from}</p>
                                    <p className="text-xs text-gray-500">para {selectedEmail.to}</p>
                                </div>
                                <div className="text-right text-xs text-gray-500">
                                    <p>{new Date(selectedEmail.date).toLocaleDateString()} {new Date(selectedEmail.date).toLocaleTimeString()}</p>
                                </div>
                            </div>
                        </div>

                        {/* Message Body */}
                        <div className="flex-1 overflow-y-auto px-6 py-4 text-gray-800 text-sm leading-relaxed whitespace-pre-wrap border-t border-gray-100">
                            {selectedEmail.message}
                            
                            <div className="mt-8 p-4 bg-gray-50 rounded border border-gray-100">
                                <p className="text-xs text-gray-500 mb-2 font-bold flex items-center gap-1">
                                    <Paperclip size={12}/> Anexos do Sistema
                                </p>
                                <div className="flex gap-2">
                                    <div className="flex items-center gap-2 p-2 bg-white border rounded shadow-sm text-xs cursor-pointer hover:bg-blue-50 transition">
                                        <FileText size={16} className="text-red-500"/>
                                        <span>protocolo_detalhes.pdf</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Reply Area */}
                        <div className="p-4 border-t bg-gray-50">
                            <button 
                                onClick={handleReply}
                                className="flex items-center gap-2 px-4 py-2 bg-white border rounded-full text-gray-600 shadow-sm hover:shadow hover:text-blue-600 text-sm font-medium transition w-fit"
                            >
                                <Reply size={16} /> Responder
                            </button>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-gray-300 bg-gray-50/50">
                        <Mail size={64} className="mb-4 opacity-50" />
                        <p className="text-lg font-medium">Selecione uma mensagem para ler</p>
                    </div>
                )}
            </div>

            {/* Composition Modal */}
            <Modal
                isOpen={isComposeOpen}
                onClose={() => setIsComposeOpen(false)}
                title="Nova Mensagem"
                maxWidth="max-w-3xl"
            >
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Para:</label>
                        <input 
                            type="email" 
                            className="w-full border rounded p-2 focus:ring-2 focus:ring-blue-500 outline-none" 
                            value={composeTo}
                            onChange={e => setComposeTo(e.target.value)}
                            placeholder="destinatario@email.com"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Assunto:</label>
                        <input 
                            type="text" 
                            className="w-full border rounded p-2 focus:ring-2 focus:ring-blue-500 outline-none" 
                            value={composeSubject}
                            onChange={e => setComposeSubject(e.target.value)}
                            placeholder="Assunto da mensagem..."
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Mensagem:</label>
                        <textarea 
                            className="w-full border rounded p-3 h-64 focus:ring-2 focus:ring-blue-500 outline-none resize-none" 
                            value={composeMessage}
                            onChange={e => setComposeMessage(e.target.value)}
                            placeholder="Escreva sua mensagem aqui..."
                        ></textarea>
                    </div>
                    <div className="flex justify-end gap-3 pt-2">
                        <button onClick={() => setIsComposeOpen(false)} className="px-4 py-2 border rounded text-gray-600 hover:bg-gray-50">
                            Cancelar
                        </button>
                        <button onClick={handleSendEmail} className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 font-bold flex items-center gap-2">
                            <Send size={16} /> Enviar
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

const SidebarItem = ({ icon, label, count, active, onClick }: any) => (
    <button 
        onClick={onClick}
        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors mb-1 ${active ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-200'}`}
    >
        <div className="flex items-center gap-3">
            {icon}
            <span>{label}</span>
        </div>
        {count && (
            <span className={`text-xs px-2 py-0.5 rounded-full ${active ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'}`}>
                {count}
            </span>
        )}
    </button>
);