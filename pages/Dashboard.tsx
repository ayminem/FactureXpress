
import React from 'react';
import { Link } from 'react-router-dom';
import { FilePlus, Users, DollarSign, Receipt } from 'lucide-react';
import { useAppContext } from '../contexts/AppContext';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { formatCurrency, formatDate } from '../lib/utils';
import { t } from '../lib/i18n';

const StatCard = ({ title, value, icon }: { title: string; value: string; icon: React.ReactNode }) => (
  <Card>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium text-zinc-500 dark:text-zinc-400">{title}</CardTitle>
      {icon}
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold text-zinc-800 dark:text-zinc-100">{value}</div>
    </CardContent>
  </Card>
);

const Dashboard: React.FC = () => {
  const { state } = useAppContext();
  const { ownerProfile, invoices, clients, settings } = state;
  const lang = settings.language;

  const invoicesThisMonth = invoices.filter(inv => {
    const invoiceDate = new Date(inv.issueDate);
    const today = new Date();
    return invoiceDate.getMonth() === today.getMonth() && invoiceDate.getFullYear() === today.getFullYear();
  });

  const totalRevenue = invoices
    .filter(inv => inv.status === 'paid')
    .reduce((sum, inv) => {
      const subtotal = inv.items.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);
      const tax = subtotal * (inv.taxRate / 100);
      const discount = inv.discount.type === 'percentage' 
        ? subtotal * (inv.discount.value / 100) 
        : inv.discount.value;
      return sum + subtotal + tax - discount;
    }, 0);

  const recentInvoices = [...invoices].sort((a, b) => new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime()).slice(0, 5);
  
  const statusLabels = {
    draft: t('status_draft', lang),
    sent: t('status_sent', lang),
    paid: t('status_paid', lang),
    overdue: t('status_overdue', lang),
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-zinc-800 dark:text-zinc-100">{t('dashboard_welcome', lang)} {ownerProfile.name || 'User'}!</h1>
        <p className="text-zinc-500 dark:text-zinc-400">{t('dashboard_snapshot', lang)}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <StatCard title={t('dashboard_revenue', lang)} value={formatCurrency(totalRevenue, settings)} icon={<DollarSign className="h-4 w-4 text-zinc-500" />} />
        <StatCard title={t('dashboard_invoices_month', lang)} value={String(invoicesThisMonth.length)} icon={<Receipt className="h-4 w-4 text-zinc-500" />} />
        <StatCard title={t('dashboard_total_clients', lang)} value={String(clients.length)} icon={<Users className="h-4 w-4 text-zinc-500" />} />
      </div>

      <div className="grid gap-6">
         <Card className="flex flex-col justify-between md:col-span-2">
          <CardHeader>
            <CardTitle>{t('dashboard_create_invoice', lang)}</CardTitle>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 pt-2">{t('dashboard_create_invoice_desc', lang)}</p>
          </CardHeader>
          <CardContent>
            <Link to="/invoice/new">
              <Button size="lg" className="w-full">
                <FilePlus className="mr-2 h-5 w-5" />
                {t('dashboard_create_new_invoice_btn', lang)}
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="text-2xl font-bold text-zinc-800 dark:text-zinc-100 mb-4">{t('dashboard_recent_invoices', lang)}</h2>
        <Card>
          <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {recentInvoices.length > 0 ? recentInvoices.map(invoice => {
              const client = clients.find(c => c.id === invoice.clientId);
              return (
                <Link to={`/invoice/${invoice.id}`} key={invoice.id} className="block hover:bg-zinc-50 dark:hover:bg-zinc-800/50 p-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-zinc-800 dark:text-zinc-100">{invoice.invoiceNumber} - {client?.name || 'N/A'}</p>
                      <p className="text-sm text-zinc-500 dark:text-zinc-400">{t('dashboard_issued', lang)} {formatDate(invoice.issueDate, settings)}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-zinc-800 dark:text-zinc-100">
                        {formatCurrency(
                          invoice.items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0) * (1 + invoice.taxRate/100) - (invoice.discount.type === 'fixed' ? invoice.discount.value : (invoice.items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0) * invoice.discount.value/100)), 
                          settings
                        )}
                      </p>
                       <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                          invoice.status === 'paid' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                          invoice.status === 'sent' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
                          'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                       }`}>{statusLabels[invoice.status]}</span>
                    </div>
                  </div>
                </Link>
              )
            }) : (
              <p className="p-4 text-center text-zinc-500 dark:text-zinc-400">{t('dashboard_no_invoices', lang)}</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
