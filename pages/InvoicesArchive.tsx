import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus } from 'lucide-react';
import { useAppContext } from '../contexts/AppContext';
import { Invoice } from '../types';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { formatCurrency, formatDateDDMMYYYY } from '../lib/utils';
import { t, TranslationKey } from '../lib/i18n';
import { cn } from '../lib/utils';

const statusConfig: Record<'draft' | 'sent' | 'paid' | 'overdue', { labelKey: TranslationKey; color: string; }> = {
    draft: { labelKey: 'status_draft', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' },
    sent: { labelKey: 'status_sent', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' },
    paid: { labelKey: 'status_paid', color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' },
    overdue: { labelKey: 'status_overdue', color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' },
};

const InvoiceStatusBadge = ({ status, lang }: { status: Invoice, lang: 'en'|'fr'|'ar' }) => {
    const isOverdue = status.status !== 'paid' && new Date(status.dueDate) < new Date();
    const displayStatus = isOverdue ? 'overdue' : status.status;
    const config = statusConfig[displayStatus] || statusConfig.draft;
    
    return (
        <span className={cn('text-xs font-medium px-2.5 py-1 rounded-full', config.color)}>
            {t(config.labelKey, lang)}
        </span>
    );
};

const InvoicesArchive: React.FC = () => {
  const { state } = useAppContext();
  const { invoices, clients, settings } = state;
  const lang = settings.language;
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | Invoice['status'] | 'overdue'>('all');
  const [selectedClientId, setSelectedClientId] = useState('all');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  const getInvoiceStatus = (invoice: Invoice): Invoice['status'] | 'overdue' => {
      if (invoice.status !== 'paid' && new Date(invoice.dueDate) < new Date()) {
          return 'overdue';
      }
      return invoice.status;
  }
  
  const filteredInvoices = useMemo(() => {
    return invoices
        .map(inv => ({...inv, calculatedStatus: getInvoiceStatus(inv)}))
        .filter(inv => {
            const client = clients.find(c => c.id === inv.clientId);
            const searchMatch = inv.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) || 
                                (client?.name.toLowerCase().includes(searchQuery.toLowerCase()) ?? false);
            
            const statusMatch = statusFilter === 'all' || inv.calculatedStatus === statusFilter;
            
            const clientMatch = selectedClientId === 'all' || inv.clientId === selectedClientId;

            const issueDate = new Date(inv.issueDate);
            const startDate = dateRange.start ? new Date(dateRange.start) : null;
            const endDate = dateRange.end ? new Date(dateRange.end) : null;
            
            if (startDate) startDate.setHours(0, 0, 0, 0);
            if (endDate) endDate.setHours(23, 59, 59, 999);

            const dateMatch = (!startDate || issueDate >= startDate) && (!endDate || issueDate <= endDate);

            return searchMatch && statusMatch && clientMatch && dateMatch;
        })
        .sort((a, b) => new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime());
  }, [invoices, clients, searchQuery, statusFilter, selectedClientId, dateRange]);
  
  const filterOptions: {key: typeof statusFilter, labelKey: 'filter_all'|'status_paid'|'status_sent'|'status_draft'|'status_overdue'}[] = [
      { key: 'all', labelKey: 'filter_all' },
      { key: 'paid', labelKey: 'status_paid' },
      { key: 'sent', labelKey: 'status_sent' },
      { key: 'draft', labelKey: 'status_draft' },
      { key: 'overdue', labelKey: 'status_overdue' },
  ]
  
  const selectClasses = "w-full h-10 rounded-md border border-zinc-300 bg-white dark:bg-zinc-900 dark:border-zinc-700 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 text-zinc-800 dark:text-zinc-200";

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-zinc-800 dark:text-zinc-100">{t('archive_title', lang)}</h1>
          <p className="text-zinc-500 dark:text-zinc-400">{t('archive_subtitle', lang)}</p>
        </div>
        <Link to="/invoice/new">
          <Button>
            <Plus className="ltr:mr-2 rtl:ml-2 h-4 w-4" /> {t('nav_new_invoice', lang)}
          </Button>
        </Link>
      </div>

      <Card>
        <CardContent className="p-4 space-y-4">
            <div className="relative">
                <Search className="absolute ltr:left-3 rtl:right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-400" />
                <Input 
                placeholder={t('archive_search_placeholder', lang)}
                className="ltr:pl-10 rtl:pr-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>
            <div className="grid md:grid-cols-3 gap-4">
                <div>
                    <label className="block text-sm font-medium mb-1 text-zinc-700 dark:text-zinc-300">{t('filter_by_client', lang)}</label>
                    <select value={selectedClientId} onChange={e => setSelectedClientId(e.target.value)} className={selectClasses}>
                        <option value="all">{t('filter_all_clients', lang)}</option>
                        {clients.map(client => (
                            <option key={client.id} value={client.id}>{client.name}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1 text-zinc-700 dark:text-zinc-300">{t('filter_date_start', lang)}</label>
                    <Input type="date" value={dateRange.start} onChange={e => setDateRange(p => ({...p, start: e.target.value}))} />
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1 text-zinc-700 dark:text-zinc-300">{t('filter_date_end', lang)}</label>
                    <Input type="date" value={dateRange.end} onChange={e => setDateRange(p => ({...p, end: e.target.value}))} />
                </div>
            </div>
            <div className="flex gap-2 flex-wrap pt-4 border-t border-zinc-200 dark:border-zinc-800">
                {filterOptions.map(opt => (
                    <Button key={opt.key} variant={statusFilter === opt.key ? 'primary' : 'outline'} size="sm" onClick={() => setStatusFilter(opt.key)}>
                        {t(opt.labelKey, lang)}
                    </Button>
                ))}
            </div>
        </CardContent>
      </Card>
      
      {/* Cards for mobile */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:hidden">
        {filteredInvoices.map(invoice => {
          const client = clients.find(c => c.id === invoice.clientId);
          const total = invoice.items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0) * (1 + invoice.taxRate/100) - (invoice.discount.type === 'fixed' ? invoice.discount.value : (invoice.items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0) * invoice.discount.value/100));
          return (
            <Link to={`/invoice/${invoice.id}`} key={invoice.id}>
              <Card className="h-full hover:border-indigo-400 dark:hover:border-indigo-500 transition-colors">
                <CardHeader>
                  <CardTitle className="flex justify-between items-start">
                    <span className="flex-1 mr-2 text-base text-zinc-800 dark:text-zinc-100">{client?.name || 'N/A'}</span>
                    <InvoiceStatusBadge status={invoice} lang={lang}/>
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm space-y-1 text-zinc-600 dark:text-zinc-400">
                  <p className="font-semibold text-lg text-zinc-800 dark:text-zinc-100">{formatCurrency(total, settings)}</p>
                  <p className="text-zinc-500 dark:text-zinc-400"># {invoice.invoiceNumber}</p>
                  <p className="text-zinc-500 dark:text-zinc-400">{t('preview_date_due', lang)} {formatDateDDMMYYYY(invoice.dueDate)}</p>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
      
      {/* Table for desktop */}
      <Card className="hidden md:block">
        <CardContent className="p-0">
           <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-zinc-50 dark:bg-zinc-800">
                  <tr>
                    <th className="p-4 text-left font-semibold text-zinc-600 dark:text-zinc-300">{t('status', lang)}</th>
                    <th className="p-4 text-left font-semibold text-zinc-600 dark:text-zinc-300">#</th>
                    <th className="p-4 text-left font-semibold text-zinc-600 dark:text-zinc-300">{t('clients_title', lang).slice(0,-1)}</th>
                    <th className="p-4 text-left font-semibold text-zinc-600 dark:text-zinc-300">{t('preview_date_issued', lang)}</th>
                    <th className="p-4 text-left font-semibold text-zinc-600 dark:text-zinc-300">{t('preview_date_due', lang)}</th>
                    <th className="p-4 text-right font-semibold text-zinc-600 dark:text-zinc-300">{t('preview_total', lang)}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {filteredInvoices.map(invoice => {
                    const client = clients.find(c => c.id === invoice.clientId);
                    const total = invoice.items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0) * (1 + invoice.taxRate/100) - (invoice.discount.type === 'fixed' ? invoice.discount.value : (invoice.items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0) * invoice.discount.value/100));
                    return (
                        <tr key={invoice.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 cursor-pointer" onClick={() => window.location.hash = `/invoice/${invoice.id}`}>
                          <td className="p-4"><InvoiceStatusBadge status={invoice} lang={lang}/></td>
                          <td className="p-4 font-medium text-zinc-800 dark:text-zinc-100">{invoice.invoiceNumber}</td>
                          <td className="p-4 text-zinc-600 dark:text-zinc-300">{client?.name || 'N/A'}</td>
                          <td className="p-4 text-zinc-600 dark:text-zinc-300">{formatDateDDMMYYYY(invoice.issueDate)}</td>
                          <td className="p-4 text-zinc-600 dark:text-zinc-300">{formatDateDDMMYYYY(invoice.dueDate)}</td>
                          <td className="p-4 text-right font-semibold text-zinc-800 dark:text-zinc-100">{formatCurrency(total, settings)}</td>
                        </tr>
                    )
                  })}
                </tbody>
              </table>
           </div>
        </CardContent>
      </Card>

      {filteredInvoices.length === 0 && (
          <p className="p-8 text-center text-zinc-500 dark:text-zinc-400">{t('clients_no_clients', lang).replace(t('clients_title', lang), t('archive_title', lang))}</p>
      )}
    </div>
  );
};

export default InvoicesArchive;