
import React, { useMemo, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Download, FileText, Image, Trash2, ArrowLeft, Mail, Phone, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';

import { useAppContext } from '../contexts/AppContext';
import { Button } from '../components/ui/Button';
import { formatCurrency, formatDateDDMMYYYY } from '../lib/utils';
import { exportToCsv, exportToPng, exportToPdf } from '../services/exportService';
import { t } from '../lib/i18n';

const InvoicePreview: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { state, dispatch } = useAppContext();
  const lang = state.settings.language;
  const navigate = useNavigate();
  const invoiceRef = useRef<HTMLDivElement>(null);

  const invoice = useMemo(() => state.invoices.find(inv => inv.id === id), [id, state.invoices]);
  const client = useMemo(() => state.clients.find(c => c.id === invoice?.clientId), [invoice, state.clients]);
  
  if (!invoice || !client) {
    return (
      <div className="text-center">
        <h2 className="text-2xl font-bold">{t('preview_not_found', lang)}</h2>
        <p className="text-zinc-500">{t('preview_not_found_desc', lang)}</p>
        <Link to="/invoices"><Button className="mt-4">{t('preview_go_invoices', lang)}</Button></Link>
      </div>
    );
  }
  
  const owner = state.ownerProfile;
  const subtotal = invoice.items.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);
  const taxAmount = subtotal * (invoice.taxRate / 100);
  const discountAmount = invoice.discount.type === 'percentage'
    ? subtotal * (invoice.discount.value / 100)
    : invoice.discount.value;
  const total = subtotal + taxAmount - discountAmount;

  const handleDelete = () => {
    if (window.confirm(t('clients_delete_confirm', lang).replace(t('clients_title', lang).slice(0,-1), t('preview_title', lang)))) {
      dispatch({ type: 'DELETE_INVOICE', payload: invoice.id });
      toast.success(t('toast_success_deleted', lang).replace('{item}', t('preview_title', lang)));
      navigate('/invoices');
    }
  };
  
  const a4Style = 'max-w-4xl mx-auto bg-white dark:bg-zinc-900 rounded-lg shadow-lg border border-zinc-200 dark:border-zinc-800';

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <Button variant="outline" onClick={() => navigate('/invoices')} className="self-start">
          <ArrowLeft className="ltr:mr-2 rtl:ml-2 h-4 w-4" /> {t('back_to_invoices', lang)}
        </Button>
        <div className="flex items-center gap-2 flex-wrap justify-start">
          <Button variant="secondary" onClick={() => exportToCsv(invoice, client, state.ownerProfile, state.settings)}>
            <FileText className="ltr:mr-2 rtl:ml-2 h-4 w-4" /> {t('preview_export_csv', lang)}
          </Button>
          <Button variant="secondary" onClick={() => exportToPng(`invoice-${invoice.invoiceNumber}`)}>
            <Image className="ltr:mr-2 rtl:ml-2 h-4 w-4" /> {t('preview_export_png', lang)}
          </Button>
          <Button onClick={() => exportToPdf(`invoice-${invoice.invoiceNumber}`)}>
            <Download className="ltr:mr-2 rtl:ml-2 h-4 w-4" /> {t('preview_export_pdf', lang)}
          </Button>
          <Button variant="destructive" onClick={handleDelete}>
             <Trash2 className="ltr:mr-2 rtl:ml-2 h-4 w-4" /> {t('delete', lang)}
          </Button>
        </div>
      </div>
      
      <div ref={invoiceRef} className={a4Style}>
        <div className="p-8 md:p-12">
            {/* Header */}
            <div className="grid md:grid-cols-2 gap-8 mb-12">
                <div>
                    {owner.logoUrl ? 
                    <img src={owner.logoUrl} alt="Company Logo" className="h-16 mb-4 object-contain" /> :
                    <h1 className="text-3xl font-bold text-zinc-800 dark:text-zinc-100">{owner.name || t('settings_profile_name', lang)}</h1>
                    }
                    <div className="text-sm text-zinc-500 dark:text-zinc-400 space-y-1">
                        <p className="whitespace-pre-line">{owner.address}</p>
                        <p className="flex items-center gap-2"><Mail size={12}/> {owner.email}</p>
                        <p className="flex items-center gap-2"><Phone size={12}/> {owner.phone}</p>
                    </div>
                </div>
                <div className="text-left md:text-right">
                    <h2 className="text-4xl font-bold text-zinc-800 dark:text-zinc-100 mb-2 uppercase">{t('preview_title', lang)}</h2>
                    <p className="text-zinc-500 dark:text-zinc-400"># {invoice.invoiceNumber}</p>
                    <div className="mt-4 text-sm">
                    <p className="text-zinc-500 dark:text-zinc-400">{t('preview_date_issued', lang)} <span className="font-medium text-zinc-700 dark:text-zinc-200">{formatDateDDMMYYYY(invoice.issueDate)}</span></p>
                    <p className="text-zinc-500 dark:text-zinc-400">{t('preview_date_due', lang)} <span className="font-medium text-zinc-700 dark:text-zinc-200">{formatDateDDMMYYYY(invoice.dueDate)}</span></p>
                    </div>
                </div>
            </div>

            {/* Client Info */}
            <div className="mb-12">
                <h3 className="text-sm font-semibold text-zinc-500 dark:text-zinc-400 mb-2 uppercase">{t('preview_bill_to', lang)}</h3>
                <p className="text-lg font-bold text-zinc-800 dark:text-zinc-100">{client.name}</p>
                <div className="text-sm text-zinc-500 dark:text-zinc-400">
                    <p className="whitespace-pre-line">{client.address}</p>
                    <p>{client.email}</p>
                </div>
            </div>

            {/* Items Table */}
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="border-b-2 border-zinc-200 dark:border-zinc-800">
                        <tr>
                            <th className="p-4 font-semibold text-zinc-600 dark:text-zinc-300">{t('preview_item', lang)}</th>
                            <th className="p-4 text-right font-semibold text-zinc-600 dark:text-zinc-300">{t('quantity', lang)}</th>
                            <th className="p-4 text-right font-semibold text-zinc-600 dark:text-zinc-300">{t('price', lang)}</th>
                            <th className="p-4 text-right font-semibold text-zinc-600 dark:text-zinc-300">{t('preview_total', lang)}</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                        {invoice.items.map(item => (
                            <tr key={item.id}>
                                <td className="p-4">
                                    <p className="font-medium text-zinc-800 dark:text-zinc-100">{item.name}</p>
                                    <p className="text-sm text-zinc-500 dark:text-zinc-400">{item.description}</p>
                                </td>
                                <td className="p-4 text-right text-zinc-500 dark:text-zinc-400">{item.quantity}</td>
                                <td className="p-4 text-right text-zinc-500 dark:text-zinc-400">{formatCurrency(item.unitPrice, state.settings)}</td>
                                <td className="p-4 text-right font-medium text-zinc-800 dark:text-zinc-100">{formatCurrency(item.unitPrice * item.quantity, state.settings)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Totals */}
            <div className="flex justify-end mt-8">
                <div className="w-full max-w-xs space-y-3">
                    <div className="flex justify-between text-zinc-500 dark:text-zinc-400"><span>{t('total_ht', lang)}</span><span>{formatCurrency(subtotal, state.settings)}</span></div>
                    <div className="flex justify-between text-zinc-500 dark:text-zinc-400"><span>{t('wizard_s3_tax', lang)} ({invoice.taxRate}%)</span><span>{formatCurrency(taxAmount, state.settings)}</span></div>
                    <div className="flex justify-between text-zinc-500 dark:text-zinc-400"><span>{t('wizard_s3_discount', lang)}</span><span>-{formatCurrency(discountAmount, state.settings)}</span></div>
                    <div className="border-t border-zinc-200 dark:border-zinc-700"></div>
                    <div className="flex justify-between font-bold text-xl text-zinc-800 dark:text-zinc-100"><span>{t('total_ttc', lang)}</span><span>{formatCurrency(total, state.settings)}</span></div>
                </div>
            </div>

            {/* Notes & Signatures */}
            <div className="mt-16 grid md:grid-cols-2 gap-16">
                 <div>
                    <h4 className="font-semibold text-zinc-800 dark:text-zinc-100 mb-2">{t('notes', lang)}</h4>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">{t('wizard_s3_payment_terms', lang)}: {invoice.paymentTerms}. {t('preview_thank_you', lang)}</p>
                </div>
                 <div className="grid grid-cols-2 gap-8 text-center text-sm">
                     <div>
                         <div className="border-t border-zinc-300 dark:border-zinc-700 pt-2 mt-16">
                            {t('preview_signature_issuer', lang)}
                         </div>
                     </div>
                      <div>
                         <div className="border-t border-zinc-300 dark:border-zinc-700 pt-2 mt-16">
                            {t('preview_signature_client', lang)}
                         </div>
                     </div>
                 </div>
            </div>
        </div>
        <div className="text-center text-xs text-zinc-400 dark:text-zinc-600 p-4 border-t border-zinc-100 dark:border-zinc-800">
            {t('preview_created_by', lang)} Facturexpress
        </div>
      </div>
    </div>
  );
};

export default InvoicePreview;
