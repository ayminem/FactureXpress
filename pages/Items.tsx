
import React, { useState, useMemo, useRef } from 'react';
import { Plus, Edit, Trash2, Search, Image as ImageIcon, Upload } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import toast from 'react-hot-toast';
import { useAppContext } from '../contexts/AppContext';
import { Item } from '../types';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { formatCurrency } from '../lib/utils';
import AIAssistant from '../components/AIAssistant';
import { t } from '../lib/i18n';

const ItemForm: React.FC<{ item?: Item; onSave: (item: Item) => void; lang: 'en'|'fr'|'ar' }> = ({ item, onSave, lang }) => {
  const [formData, setFormData] = useState<Omit<Item, 'id'>>({
    name: item?.name || '',
    description: item?.description || '',
    unitPrice: item?.unitPrice || 0,
    photoUrl: item?.photoUrl || '',
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    setFormData({ ...formData, [name]: type === 'number' ? parseFloat(value) : value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, photoUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGeneratedDescription = (text: string) => {
    setFormData(prev => ({ ...prev, description: text }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || formData.unitPrice <= 0) {
      toast.error(t('toast_error_required', lang).replace('{field}', t('name', lang) + ' & ' + t('price', lang)));
      return;
    }
    onSave({ id: item?.id || uuidv4(), ...formData });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input name="name" value={formData.name} onChange={handleChange} placeholder={t('items_form_name', lang)} required />
      <div className="relative">
        <Input name="description" value={formData.description} onChange={handleChange} placeholder={t('items_form_desc', lang)} />
        <div className="absolute top-1/2 rtl:left-2 ltr:right-2 -translate-y-1/2">
             <AIAssistant 
                promptContext={formData.name}
                onGeneratedText={handleGeneratedDescription}
             />
        </div>
      </div>
      <Input name="unitPrice" type="number" step="0.01" value={formData.unitPrice} onChange={handleChange} placeholder={t('items_form_price', lang)} required />
      
      <div>
        <label className="text-sm font-medium">{t('items_form_photo', lang)}</label>
        <div className="mt-1 flex items-center gap-4">
          <div className="w-16 h-16 rounded-md bg-zinc-200 dark:bg-zinc-800 flex-shrink-0 flex items-center justify-center">
            {formData.photoUrl ? (
              <img src={formData.photoUrl} alt="Item" className="w-full h-full object-cover rounded-md" />
            ) : (
              <ImageIcon className="h-8 w-8 text-zinc-400" />
            )}
          </div>
          <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
          <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()}>
            <Upload className="ltr:mr-2 rtl:ml-2 h-4 w-4" />
            {formData.photoUrl ? t('items_change_photo', lang) : t('items_upload_photo', lang)}
          </Button>
        </div>
      </div>

      <div className="flex justify-end pt-4">
        <Button type="submit">{t('items_save_btn', lang)}</Button>
      </div>
    </form>
  );
};

const Items: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const lang = state.settings.language;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSaveItem = (item: Item) => {
    if (editingItem) {
      dispatch({ type: 'UPDATE_ITEM', payload: item });
      toast.success(t('toast_success_updated', lang).replace('{item}', t('nav_items', lang).slice(0, -1)));
    } else {
      dispatch({ type: 'ADD_ITEM', payload: item });
      toast.success(t('toast_success_added', lang).replace('{item}', t('nav_items', lang).slice(0, -1)));
    }
    setEditingItem(undefined);
    setIsModalOpen(false);
  };

  const openAddModal = () => {
    setEditingItem(undefined);
    setIsModalOpen(true);
  };

  const openEditModal = (item: Item) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  const handleDeleteItem = (id: string) => {
    if (window.confirm(t('clients_delete_confirm', lang).replace(t('clients_title', lang).slice(0,-1), t('nav_items', lang).slice(0, -1)))) {
        dispatch({ type: 'DELETE_ITEM', payload: id });
        toast.success(t('toast_success_deleted', lang).replace('{item}', t('nav_items', lang).slice(0, -1)));
    }
  };
  
  const filteredItems = useMemo(() => {
    return state.items.filter(item => 
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [state.items, searchQuery]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-zinc-800 dark:text-zinc-100">{t('items_title', lang)}</h1>
          <p className="text-zinc-500 dark:text-zinc-400">{t('items_subtitle', lang)}</p>
        </div>
        <Button onClick={openAddModal}>
          <Plus className="ltr:mr-2 rtl:ml-2 h-4 w-4" /> {t('items_add_new', lang)}
        </Button>
      </div>
      
      <div className="relative">
        <Search className="absolute ltr:left-3 rtl:right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-400" />
        <Input 
          placeholder={t('items_search_placeholder', lang)}
          className="ltr:pl-10 rtl:pr-10"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>
      
      {/* Mobile View - Cards */}
       <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:hidden">
        {filteredItems.length > 0 ? filteredItems.map(item => (
          <Card key={item.id} className="flex flex-col">
             <CardHeader className="flex-row items-start justify-between">
                <div className="flex-1">
                  <CardTitle>{item.name}</CardTitle>
                   <p className="text-sm font-semibold text-indigo-500 dark:text-indigo-400">{formatCurrency(item.unitPrice, state.settings)}</p>
                </div>
                 <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEditModal(item)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:text-red-600" onClick={() => handleDeleteItem(item.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
            </CardHeader>
            <CardContent className="text-sm text-zinc-600 dark:text-zinc-400 flex-1">
              <p className="line-clamp-2">{item.description}</p>
            </CardContent>
          </Card>
        )) : (
            <p className="p-4 text-center text-zinc-500 dark:text-zinc-400 col-span-full">{t('items_no_items', lang)}</p>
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
                    <th className="p-4 text-left font-semibold text-zinc-600 dark:text-zinc-300">{t('description', lang)}</th>
                    <th className="p-4 text-right font-semibold text-zinc-600 dark:text-zinc-300">{t('price', lang)}</th>
                    <th className="p-4 text-right font-semibold text-zinc-600 dark:text-zinc-300">{t('actions', lang)}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {filteredItems.length > 0 ? filteredItems.map(item => (
                    <tr key={item.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                      <td className="p-4 font-medium text-zinc-800 dark:text-zinc-100 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-md bg-zinc-200 dark:bg-zinc-800 flex-shrink-0 flex items-center justify-center">
                            {item.photoUrl ? <img src={item.photoUrl} alt={item.name} className="w-full h-full object-cover rounded-md" /> : <ImageIcon className="h-5 w-5 text-zinc-400" />}
                        </div>
                        {item.name}
                      </td>
                      <td className="p-4 text-zinc-500 dark:text-zinc-400 truncate max-w-xs">{item.description}</td>
                      <td className="p-4 text-right text-zinc-500 dark:text-zinc-400">{formatCurrency(item.unitPrice, state.settings)}</td>
                      <td className="p-4">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => openEditModal(item)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-600" onClick={() => handleDeleteItem(item.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-zinc-500 dark:text-zinc-400">{t('items_no_items', lang)}</td>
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
        title={editingItem ? t('items_edit_item', lang) : t('items_add_item', lang)}
      >
        <ItemForm item={editingItem} onSave={handleSaveItem} lang={lang} />
      </Modal>
    </div>
  );
};

export default Items;
