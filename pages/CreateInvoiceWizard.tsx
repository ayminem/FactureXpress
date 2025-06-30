
import React, { useState, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import toast from 'react-hot-toast';
import { ArrowLeft, ArrowRight, Trash2, Plus, Search, Calendar as CalendarIcon, UserPlus, PackagePlus } from 'lucide-react';
import { useAppContext } from '../contexts/AppContext';
import { Invoice, Client, Item, InvoiceItem, DiscountType, Language, AppSettings } from '../types';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card, CardContent } from '../components/ui/Card';
import { generateInvoiceNumber, formatCurrency, cn } from '../lib/utils';
import { t } from '../lib/i18n';
import Modal from '../components/ui/Modal';

// Reusable forms for modals
const ClientFormForModal: React.FC<{ onSave: (client: Client) => void; lang: Language }> = ({ onSave, lang }) => {
  const [formData, setFormData] = useState<Omit<Client, 'id'>>({ name: '', email: '', phone: '', address: '' });
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, [e.target.name]: e.target.value });
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email) {
      toast.error(t('toast_error_required', lang).replace('{field}', `${t('name', lang)} & ${t('email', lang)}`));
      return;
    }
    onSave({ id: uuidv4(), ...formData });
  };
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input name="name" value={formData.name} onChange={handleChange} placeholder={t('clients_form_name', lang)} required />
      <Input name="email" type="email" value={formData.email} onChange={handleChange} placeholder={t('clients_form_email', lang)} required />
      <Input name="phone" value={formData.phone} onChange={handleChange} placeholder={t('clients_form_phone', lang)} />
      <Input name="address" value={formData.address} onChange={handleChange} placeholder={t('clients_form_address', lang)} />
      <div className="flex justify-end pt-4"><Button type="submit">{t('clients_save_btn', lang)}</Button></div>
    </form>
  );
};

const ItemFormForModal: React.FC<{ onSave: (item: Item) => void; lang: Language }> = ({ onSave, lang }) => {
  const [formData, setFormData] = useState<Omit<Item, 'id'>>({ name: '', description: '', unitPrice: 0, photoUrl: '' });
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    setFormData({ ...formData, [name]: type === 'number' ? parseFloat(value) : value });
  };
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || formData.unitPrice <= 0) {
      toast.error(t('toast_error_required', lang).replace('{field}', `${t('name', lang)} & ${t('price', lang)}`));
      return;
    }
    onSave({ id: uuidv4(), ...formData });
  };
  return (
     <form onSubmit={handleSubmit} className="space-y-4">
      <Input name="name" value={formData.name} onChange={handleChange} placeholder={t('items_form_name', lang)} required />
      <Input name="description" value={formData.description} onChange={handleChange} placeholder={t('items_form_desc', lang)} />
      <Input name="unitPrice" type="number" step="0.01" value={formData.unitPrice} onChange={handleChange} placeholder={t('items_form_price', lang)} required />
      <div className="flex justify-end pt-4"><Button type="submit">{t('items_save_btn', lang)}</Button></div>
    </form>
  );
};


const SelectClientStep = ({ clients, selectedClientId, onSelect, onClientAdded, lang }: { clients: Client[], selectedClientId: string | null, onSelect: (id: string) => void, onClientAdded: (client: Client) => void, lang: Language }) => {
  const [search, setSearch] = useState('');
  const [isClientModalOpen, setClientModalOpen] = useState(false);
  const filteredClients = clients.filter(c => c.name.toLowerCase().includes(search.toLowerCase()));

  const handleSaveClient = (client: Client) => {
    onClientAdded(client);
    setClientModalOpen(false);
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-semibold">{t('wizard_s1_title', lang)}</h3>
        <Button variant="outline" size="sm" onClick={() => setClientModalOpen(true)}>
          <UserPlus size={16} className="ltr:mr-2 rtl:ml-2" /> {t('wizard_add_new_client_btn', lang)}
        </Button>
      </div>
      <div className="relative">
        <Search className="absolute ltr:left-3 rtl:right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-400" />
        <Input placeholder={t('wizard_s1_search', lang)} className="ltr:pl-10 rtl:pr-10" value={search} onChange={e => setSearch(e.target.value)} />
      </div>
      <div className="max-h-60 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
        {filteredClients.length > 0 ? filteredClients.map(client => (
          <div key={client.id} onClick={() => onSelect(client.id)}
            className={cn('p-4 rounded-lg border cursor-pointer transition-colors',
              selectedClientId === client.id ? 'bg-indigo-50 dark:bg-indigo-900/50 border-indigo-500' : 'bg-zinc-50 dark:bg-zinc-800/50 hover:bg-zinc-100 dark:hover:bg-zinc-800 border-zinc-200 dark:border-zinc-700'
            )}>
            <p className="font-semibold text-zinc-800 dark:text-zinc-100">{client.name}</p>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">{client.email}</p>
          </div>
        )) : (
            <p className="text-center text-zinc-500 p-4">{t('wizard_s1_no_match', lang)}</p>
        )}
      </div>
       <Modal isOpen={isClientModalOpen} onClose={() => setClientModalOpen(false)} title={t('clients_add_client', lang)}>
        <ClientFormForModal onSave={handleSaveClient} lang={lang} />
      </Modal>
    </div>
  );
};


const AddItemsStep = ({ allItems, invoiceItems, setInvoiceItems, onItemAdded, settings, lang }: { allItems: Item[], invoiceItems: InvoiceItem[], setInvoiceItems: React.Dispatch<React.SetStateAction<InvoiceItem[]>>, onItemAdded: (item: Item) => void, settings: AppSettings, lang: Language }) => {
  const [isItemModalOpen, setItemModalOpen] = useState(false);
  
  const addItem = (item: Item) => {
    if (invoiceItems.find(i => i.id === item.id)) {
        toast(t('toast_item_in_invoice', lang), { icon: 'ℹ️' });
        return;
    }
    setInvoiceItems(prevItems => [...prevItems, { ...item, quantity: 1 }]);
  };

  const handleSaveItem = (item: Item) => {
    onItemAdded(item);
    setItemModalOpen(false);
    addItem(item);
  }

  const updateQuantity = (itemId: string, quantity: number) => {
    if (quantity < 1) return;
    setInvoiceItems(prevItems => prevItems.map(item => item.id === itemId ? { ...item, quantity } : item));
  };
  
  const removeItem = (itemId: string) => setInvoiceItems(prevItems => prevItems.filter(item => item.id !== itemId));
  
  return (
    <div className="grid md:grid-cols-2 gap-8">
      <div>
        <h3 className="text-xl font-semibold mb-4">{t('wizard_s2_invoice_items', lang)}</h3>
        <div className="space-y-2 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
            {invoiceItems.length > 0 ? invoiceItems.map(item => (
                <Card key={item.id} className="p-3 bg-zinc-50 dark:bg-zinc-800/50">
                    <div className="flex justify-between items-center gap-2">
                        <div className="flex-1">
                            <p className="font-semibold text-zinc-800 dark:text-zinc-100">{item.name}</p>
                            <p className="text-sm text-zinc-500 dark:text-zinc-400">{formatCurrency(item.unitPrice, settings)}</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <Input type="number" value={item.quantity} onChange={e => updateQuantity(item.id, parseInt(e.target.value) || 1)} className="w-16 h-8 text-center" />
                            <Button variant="ghost" size="icon" className="text-red-500 h-8 w-8" onClick={() => removeItem(item.id)}><Trash2 size={16}/></Button>
                        </div>
                    </div>
                </Card>
            )) : <p className="text-zinc-500 dark:text-zinc-400 text-center p-4">{t('wizard_s2_no_items', lang)}</p>}
        </div>
      </div>
       <div>
        <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold">{t('wizard_s2_available_items', lang)}</h3>
            <Button variant="outline" size="sm" onClick={() => setItemModalOpen(true)}>
                <PackagePlus size={16} className="ltr:mr-2 rtl:ml-2" /> {t('wizard_add_new_item_btn', lang)}
            </Button>
        </div>
        <div className="space-y-2 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
            {allItems.length > 0 ? allItems.map(item => (
                <Card key={item.id} className="p-3 flex justify-between items-center hover:bg-zinc-50 dark:hover:bg-zinc-800/50 cursor-pointer" onClick={() => addItem(item)}>
                    <div>
                        <p className="font-semibold text-zinc-800 dark:text-zinc-100">{item.name}</p>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400">{formatCurrency(item.unitPrice, settings)}</p>
                    </div>
                    <Button variant="outline" size="sm"><Plus size={16} className="ltr:mr-1 rtl:ml-1"/> {t('add', lang)}</Button>
                </Card>
            )) : <p className="text-zinc-500 dark:text-zinc-400 text-center p-4">{t('wizard_s2_no_available', lang)}</p>}
        </div>
      </div>
      <Modal isOpen={isItemModalOpen} onClose={() => setItemModalOpen(false)} title={t('items_add_item', lang)}>
        <ItemFormForModal onSave={handleSaveItem} lang={lang} />
      </Modal>
    </div>
  )
}

interface FinalizeStepProps {
    invoiceItems: InvoiceItem[];
    details: any;
    setDetails: any;
    settings: AppSettings;
    lang: Language;
}

const FinalizeStep: React.FC<FinalizeStepProps> = ({ invoiceItems, details, setDetails, settings, lang }) => {
    const subtotal = useMemo(() => invoiceItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0), [invoiceItems]);
    const taxAmount = useMemo(() => subtotal * (details.taxRate / 100), [subtotal, details.taxRate]);
    const discountAmount = useMemo(() => {
        return details.discount.type === 'percentage' ? subtotal * (details.discount.value / 100) : details.discount.value;
    }, [subtotal, details.discount]);
    const total = useMemo(() => subtotal + taxAmount - discountAmount, [subtotal, taxAmount, discountAmount]);

    return (
        <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-4">
                <h3 className="text-xl font-semibold">{t('wizard_s3_payment_details', lang)}</h3>
                <div>
                    <label className="text-sm font-medium mb-1 block">{t('wizard_s3_payment_terms', lang)}</label>
                    <div className="space-y-2">
                       <RadioOption name="paymentTermType" value="receipt" checked={details.paymentTermType === 'receipt'} onChange={(e) => setDetails(p=>({...p, paymentTermType: e.target.value}))} label={t('payment_term_on_receipt', lang)} lang={lang}/>
                       <RadioOption name="paymentTermType" value="net" checked={details.paymentTermType === 'net'} onChange={(e) => setDetails(p=>({...p, paymentTermType: e.target.value}))} label={t('payment_term_net_days', lang)} lang={lang}>
                           <Input type="number" value={details.netDays} onChange={e => setDetails(p=>({...p, netDays: parseInt(e.target.value)}))} className="w-20 h-8 ml-2"/>
                       </RadioOption>
                       <RadioOption name="paymentTermType" value="custom" checked={details.paymentTermType === 'custom'} onChange={(e) => setDetails(p=>({...p, paymentTermType: e.target.value}))} label={t('payment_term_custom_date', lang)} lang={lang}>
                           <Input type="date" value={details.customDate} onChange={e => setDetails(p=>({...p, customDate: e.target.value}))} className="h-8 ml-2"/>
                       </RadioOption>
                    </div>
                </div>
                <div>
                    <label className="text-sm font-medium">{t('wizard_s3_tax_rate', lang)}</label>
                    <Input name="taxRate" type="number" value={details.taxRate} onChange={e => setDetails(p=>({...p, taxRate: parseFloat(e.target.value) || 0 }))} />
                </div>
                 <div>
                    <label className="text-sm font-medium">{t('wizard_s3_discount', lang)}</label>
                    <div className="flex gap-2">
                        <select
                            value={details.discount.type}
                            onChange={(e) => setDetails(p => ({...p, discount: {...p.discount, type: e.target.value as DiscountType}}))}
                            className="h-10 rounded-md border border-zinc-300 bg-white dark:bg-zinc-800 dark:border-zinc-700 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 text-zinc-800 dark:text-zinc-200"
                        >
                            <option value="percentage">%</option>
                            <option value="fixed">{settings.currency.symbol}</option>
                        </select>
                        <Input type="number" value={details.discount.value} onChange={e => setDetails(p => ({ ...p, discount: { ...p.discount, value: parseFloat(e.target.value) || 0 }}))}/>
                    </div>
                </div>
            </div>
            <div className="space-y-4">
                 <h3 className="text-xl font-semibold">{t('wizard_s3_summary', lang)}</h3>
                 <Card className="bg-zinc-50 dark:bg-zinc-800/50">
                    <CardContent className="p-6 space-y-3">
                        <div className="flex justify-between text-zinc-600 dark:text-zinc-300"><span>{t('total_ht', lang)}</span> <span className="font-medium text-zinc-800 dark:text-zinc-100">{formatCurrency(subtotal, settings)}</span></div>
                        <div className="flex justify-between text-zinc-600 dark:text-zinc-300"><span>{t('wizard_s3_tax', lang)} ({details.taxRate}%)</span> <span className="font-medium text-zinc-800 dark:text-zinc-100">{formatCurrency(taxAmount, settings)}</span></div>
                        <div className="flex justify-between text-zinc-600 dark:text-zinc-300"><span>{t('wizard_s3_discount', lang)}</span> <span className="font-medium text-green-600 dark:text-green-400">-{formatCurrency(discountAmount, settings)}</span></div>
                        <div className="border-t border-zinc-200 dark:border-zinc-700 my-2"></div>
                        <div className="flex justify-between text-lg font-bold text-zinc-900 dark:text-zinc-50"><span>{t('total_ttc', lang)}</span> <span>{formatCurrency(total, settings)}</span></div>
                    </CardContent>
                 </Card>
            </div>
        </div>
    );
}

const RadioOption = ({name, value, checked, onChange, label, children, lang}: {name: string, value: string, checked: boolean, onChange: (e: React.ChangeEvent<HTMLInputElement>)=>void, label: string, children?: React.ReactNode, lang: Language}) => (
    <label className="flex items-center gap-2 p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 has-[:checked]:bg-indigo-50 dark:has-[:checked]:bg-indigo-900/50 has-[:checked]:border-indigo-400">
        <input type="radio" name={name} value={value} checked={checked} onChange={onChange} className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-zinc-300"/>
        <span className="text-sm font-medium text-zinc-800 dark:text-zinc-200 flex-1">{label}</span>
        {checked && children}
    </label>
)


const CreateInvoiceWizard: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const navigate = useNavigate();
  const lang = state.settings.language;

  const STEPS = [ { id: 1, name: t('wizard_step1', lang) }, { id: 2, name: t('wizard_step2', lang) }, { id: 3, name: t('wizard_step3', lang) }];

  const [currentStep, setCurrentStep] = useState(1);
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [invoiceItems, setInvoiceItems] = useState<InvoiceItem[]>([]);
  const [invoiceDetails, setInvoiceDetails] = useState({
      taxRate: 0,
      discount: { type: 'percentage' as DiscountType, value: 0 },
      paymentTermType: 'receipt', // 'receipt', 'net', 'custom'
      netDays: 30,
      customDate: new Date().toISOString().split('T')[0],
  });

  const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, STEPS.length));
  const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 1));

  const handleClientAdded = (client: Client) => {
    dispatch({ type: 'ADD_CLIENT', payload: client });
    setSelectedClientId(client.id);
  }
  const handleItemAdded = (item: Item) => dispatch({ type: 'ADD_ITEM', payload: item });

  const handleCreateInvoice = () => {
    if (!selectedClientId || invoiceItems.length === 0) {
      toast.error(t('toast_error_required', lang).replace('{field}', `${t('clients_title', lang).slice(0,-1)} & ${t('items_title', lang).slice(0,-1)}`));
      return;
    }

    const today = new Date();
    let dueDate = new Date();
    let paymentTerms = t('payment_term_on_receipt', lang);

    if(invoiceDetails.paymentTermType === 'net'){
        dueDate.setDate(today.getDate() + (invoiceDetails.netDays || 30));
        paymentTerms = `${t('payment_term_net_days', lang)} ${invoiceDetails.netDays}`;
    } else if (invoiceDetails.paymentTermType === 'custom'){
        dueDate = new Date(invoiceDetails.customDate);
        paymentTerms = `${t('payment_term_custom_date', lang)} ${invoiceDetails.customDate}`;
    }

    const newInvoice: Invoice = {
      id: uuidv4(),
      invoiceNumber: generateInvoiceNumber(),
      clientId: selectedClientId,
      items: invoiceItems,
      issueDate: today.toISOString(),
      dueDate: dueDate.toISOString(),
      paymentTerms: paymentTerms,
      taxRate: invoiceDetails.taxRate,
      discount: invoiceDetails.discount,
      status: 'draft',
    };
    dispatch({ type: 'ADD_INVOICE', payload: newInvoice });
    toast.success(t('toast_success_invoice_created', lang));
    navigate(`/invoice/${newInvoice.id}`);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-zinc-800 dark:text-zinc-100">{t('wizard_title', lang)}</h1>
        <p className="text-zinc-500 dark:text-zinc-400">{t('wizard_subtitle', lang)}</p>
      </div>

      <div className="flex justify-between items-center">
        {STEPS.map((step, index) => (
          <React.Fragment key={step.id}>
            <div className="flex items-center flex-col md:flex-row text-center md:text-left">
              <div className={cn('w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center font-bold text-lg flex-shrink-0', currentStep >= step.id ? 'bg-indigo-500 text-white' : 'bg-zinc-200 dark:bg-zinc-700 text-zinc-500 dark:text-zinc-400')}>{step.id}</div>
              <span className={cn('mt-2 md:mt-0 md:mx-2 text-xs md:text-sm font-medium', currentStep >= step.id ? 'text-zinc-800 dark:text-zinc-100' : 'text-zinc-400 dark:text-zinc-500')}>{step.name}</span>
            </div>
            {index < STEPS.length - 1 && <div className="flex-1 h-0.5 bg-zinc-200 dark:bg-zinc-700 mx-2 md:mx-4"></div>}
          </React.Fragment>
        ))}
      </div>
      
      <Card>
        <CardContent className="p-6">
          {currentStep === 1 && <SelectClientStep clients={state.clients} selectedClientId={selectedClientId} onSelect={setSelectedClientId} onClientAdded={handleClientAdded} lang={lang}/>}
          {currentStep === 2 && <AddItemsStep allItems={state.items} invoiceItems={invoiceItems} setInvoiceItems={setInvoiceItems} onItemAdded={handleItemAdded} settings={state.settings} lang={lang}/>}
          {currentStep === 3 && <FinalizeStep invoiceItems={invoiceItems} details={invoiceDetails} setDetails={setInvoiceDetails} settings={state.settings} lang={lang}/>}
        </CardContent>
      </Card>

      <div className="flex justify-between">
        <Button variant="outline" onClick={prevStep} disabled={currentStep === 1}>
          <ArrowLeft className="ltr:mr-2 rtl:ml-2 h-4 w-4" /> {t('back', lang)}
        </Button>
        {currentStep < STEPS.length ? (
          <Button onClick={nextStep} disabled={(currentStep === 1 && !selectedClientId) || (currentStep === 2 && invoiceItems.length === 0)}>
            {t('next', lang)} <ArrowRight className="ltr:ml-2 rtl:mr-2 h-4 w-4" />
          </Button>
        ) : (
          <Button onClick={handleCreateInvoice}>
            {t('wizard_create_btn', lang)}
          </Button>
        )}
      </div>
    </div>
  );
};

export default CreateInvoiceWizard;
