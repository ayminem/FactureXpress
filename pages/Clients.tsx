
import React, { useState, useMemo } from 'react';
import { Plus, Edit, Trash2, Search, MoreVertical } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import toast from 'react-hot-toast';
import { useAppContext } from '../contexts/AppContext';
import { Client } from '../types';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { t } from '../lib/i18n';

const ClientForm: React.FC<{ client?: Client; onSave: (client: Client) => void; lang: 'en'|'fr'|'ar' }> = ({ client, onSave, lang }) => {
  const [formData, setFormData] = useState<Omit<Client, 'id'>>({
    name: client?.name || '',
    email: client?.email || '',
    phone: client?.phone || '',
    address: client?.address || '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email) {
      toast.error(t('toast_error_required', lang).replace('{field}', t('name', lang) + ' & ' + t('email', lang)));
      return;
    }
    onSave({ id: client?.id || uuidv4(), ...formData });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input name="name" value={formData.name} onChange={handleChange} placeholder={t('clients_form_name', lang)} required />
      <Input name="email" type="email" value={formData.email} onChange={handleChange} placeholder={t('clients_form_email', lang)} required />
      <Input name="phone" value={formData.phone} onChange={handleChange} placeholder={t('clients_form_phone', lang)} />
      <Input name="address" value={formData.address} onChange={handleChange} placeholder={t('clients_form_address', lang)} />
      <div className="flex justify-end pt-4">
        <Button type="submit">{t('clients_save_btn', lang)}</Button>
      </div>
    </form>
  );
};

const Clients: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const lang = state.settings.language;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSaveClient = (client: Client) => {
    if (editingClient) {
      dispatch({ type: 'UPDATE_CLIENT', payload: client });
      toast.success(t('toast_success_updated', lang).replace('{item}', t('clients_title', lang).slice(0,-1)));
    } else {
      dispatch({ type: 'ADD_CLIENT', payload: client });
      toast.success(t('toast_success_added', lang).replace('{item}', t('clients_title', lang).slice(0,-1)));
    }
    setEditingClient(undefined);
    setIsModalOpen(false);
  };

  const openAddModal = () => {
    setEditingClient(undefined);
    setIsModalOpen(true);
  };

  const openEditModal = (client: Client) => {
    setEditingClient(client);
    setIsModalOpen(true);
  };

  const handleDeleteClient = (id: string) => {
    if (window.confirm(t('clients_delete_confirm', lang))) {
        dispatch({ type: 'DELETE_CLIENT', payload: id });
        toast.success(t('toast_success_deleted', lang).replace('{item}', t('clients_title', lang).slice(0,-1)));
    }
  };
  
  const filteredClients = useMemo(() => {
    return state.clients.filter(client => 
      client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      client.email.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [state.clients, searchQuery]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-zinc-800 dark:text-zinc-100">{t('clients_title', lang)}</h1>
          <p className="text-zinc-500 dark:text-zinc-400">{t('clients_subtitle', lang)}</p>
        </div>
        <Button onClick={openAddModal}>
          <Plus className="ltr:mr-2 rtl:ml-2 h-4 w-4" /> {t('clients_add_new', lang)}
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute ltr:left-3 rtl:right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-400" />
        <Input 
          placeholder={t('clients_search_placeholder', lang)}
          className="ltr:pl-10 rtl:pr-10"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>
      
      {/* Mobile View - Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:hidden">
        {filteredClients.length > 0 ? filteredClients.map(client => (
          <Card key={client.id}>
            <CardHeader>
              <CardTitle className="flex justify-between items-start">
                <span className="flex-1 mr-2">{client.name}</span>
                 <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEditModal(client)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:text-red-600" onClick={() => handleDeleteClient(client.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-1 text-zinc-600 dark:text-zinc-400">
              <p className="truncate">{client.email}</p>
              <p>{client.phone}</p>
            </CardContent>
          </Card>
        )) : (
            <p className="p-4 text-center text-zinc-500 dark:text-zinc-400 col-span-full">{t('clients_no_clients', lang)}</p>
        )}
      </div>

      {/* Desktop View - Table */}
      <Card className="hidden md:block">
        <CardContent className="p-0">
           <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-zinc-50 dark:bg-zinc-900/50">
                  <tr>
                    <th className="p-4 text-left font-semibold text-zinc-600 dark:text-zinc-300">{t('name', lang)}</th>
                    <th className="p-4 text-left font-semibold text-zinc-600 dark:text-zinc-300">{t('email', lang)}</th>
                    <th className="p-4 text-left font-semibold text-zinc-600 dark:text-zinc-300">{t('phone', lang)}</th>
                    <th className="p-4 text-right font-semibold text-zinc-600 dark:text-zinc-300">{t('actions', lang)}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {filteredClients.length > 0 ? filteredClients.map(client => (
                    <tr key={client.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                      <td className="p-4 font-medium text-zinc-800 dark:text-zinc-100">{client.name}</td>
                      <td className="p-4 text-zinc-500 dark:text-zinc-400">{client.email}</td>
                      <td className="p-4 text-zinc-500 dark:text-zinc-400">{client.phone}</td>
                      <td className="p-4">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => openEditModal(client)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-600" onClick={() => handleDeleteClient(client.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-zinc-500 dark:text-zinc-400">{t('clients_no_clients', lang)}</td>
                    </tr>
                  )}
                </tbody>
              </table>
           </div>
        </CardContent>
      </Card>
      
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingClient ? t('clients_edit_client', lang) : t('clients_add_client', lang)}
      >
        <ClientForm client={editingClient} onSave={handleSaveClient} lang={lang} />
      </Modal>
    </div>
  );
};

export default Clients;
