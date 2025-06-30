
import React from 'react';

export type Theme = 'light' | 'dark' | 'system';
export type Language = 'en' | 'fr' | 'ar';
export type DiscountType = 'percentage' | 'fixed';

export interface OwnerProfile {
  name: string;
  email: string;
  phone: string;
  address: string;
  logoUrl?: string;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
}

export interface Item {
  id: string;
  name: string;
  description: string;
  unitPrice: number;
  photoUrl?: string;
}

export interface InvoiceItem extends Item {
  quantity: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  clientId: string;
  items: InvoiceItem[];
  issueDate: string;
  dueDate: string;
  paymentTerms: string;
  taxRate: number; // as percentage
  discount: {
    type: DiscountType;
    value: number;
  };
  notes?: string;
  status: 'draft' | 'sent' | 'paid' | 'overdue';
}

export interface AppSettings {
  theme: Theme;
  language: Language;
  currency: {
    symbol: string;
    code: string;
  };
}

export interface AppState {
  ownerProfile: OwnerProfile;
  clients: Client[];
  items: Item[];
  invoices: Invoice[];
  settings: AppSettings;
}

export type AppAction =
  | { type: 'SET_STATE'; payload: AppState }
  | { type: 'UPDATE_OWNER_PROFILE'; payload: Partial<OwnerProfile> }
  | { type: 'ADD_CLIENT'; payload: Client }
  | { type: 'UPDATE_CLIENT'; payload: Client }
  | { type: 'DELETE_CLIENT'; payload: string }
  | { type: 'ADD_ITEM'; payload: Item }
  | { type: 'UPDATE_ITEM'; payload: Item }
  | { type: 'DELETE_ITEM'; payload: string }
  | { type: 'ADD_INVOICE'; payload: Invoice }
  | { type: 'UPDATE_INVOICE'; payload: Invoice }
  | { type: 'DELETE_INVOICE'; payload: string }
  | { type: 'UPDATE_SETTINGS'; payload: Partial<AppSettings> };

export interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
}
