
// NOTE: This file requires external libraries. In a real project, you would run:
// npm install jspdf html2canvas
// For now, this code assumes these libraries are available globally if this app were built.
// Since we cannot add external dependencies, these functions will be placeholders.
// A full implementation would use the commented-out code.

import { Invoice, Client, OwnerProfile, AppSettings } from '../types';
import { formatCurrency, formatDate } from '../lib/utils';
import toast from 'react-hot-toast';

// Placeholder functions as we can't add external libs like jspdf and html2canvas
export const exportToPdf = async (invoiceId: string) => {
    toast.error("PDF export is not available in this environment.");
    console.log(`Simulating PDF export for invoice #${invoiceId}. Requires jspdf and html2canvas.`);
};

export const exportToPng = async (invoiceId: string) => {
    toast.error("PNG export is not available in this environment.");
    console.log(`Simulating PNG export for invoice #${invoiceId}. Requires html2canvas.`);
};


// Full CSV export can be implemented without external libs
const convertToCSV = (data: any[]): string => {
    if (data.length === 0) return '';
    const headers = Object.keys(data[0]);
    const csvRows = [
        headers.join(','), 
        ...data.map(row => 
            headers.map(fieldName => 
                JSON.stringify(row[fieldName], (key, value) => value === null ? '' : value)
            ).join(',')
        )
    ];
    return csvRows.join('\r\n');
};

export const exportToCsv = (invoice: Invoice, client: Client, owner: OwnerProfile, settings: AppSettings) => {
    const subtotal = invoice.items.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);
    const taxAmount = subtotal * (invoice.taxRate / 100);
    const discountAmount = invoice.discount.type === 'percentage'
        ? subtotal * (invoice.discount.value / 100)
        : invoice.discount.value;
    const total = subtotal + taxAmount - discountAmount;

    const data = invoice.items.map(item => ({
        invoiceNumber: invoice.invoiceNumber,
        issueDate: formatDate(invoice.issueDate, settings),
        dueDate: formatDate(invoice.dueDate, settings),
        clientName: client.name,
        clientEmail: client.email,
        ownerName: owner.name,
        ownerEmail: owner.email,
        itemName: item.name,
        itemDescription: item.description,
        itemQuantity: item.quantity,
        itemUnitPrice: formatCurrency(item.unitPrice, settings),
        itemTotal: formatCurrency(item.unitPrice * item.quantity, settings),
        subtotal: formatCurrency(subtotal, settings),
        taxRate: `${invoice.taxRate}%`,
        taxAmount: formatCurrency(taxAmount, settings),
        discount: `${invoice.discount.value}${invoice.discount.type === 'percentage' ? '%' : ` ${settings.currency.code}`}`,
        discountAmount: formatCurrency(discountAmount, settings),
        total: formatCurrency(total, settings),
    }));

    const csvString = convertToCSV(data);
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `invoice-${invoice.invoiceNumber}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success('CSV export successful!');
    }
};
