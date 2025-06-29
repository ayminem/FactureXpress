import React from 'react';
import { LayoutDashboard, Users, Package, FileText, Settings as SettingsIcon, FileArchive } from 'lucide-react';
import { AppState } from './types';
import { TranslationKey } from './lib/i18n';

interface NavLink {
  path: string;
  labelKey: TranslationKey;
  icon: React.ReactNode;
}

export const NAV_LINKS: NavLink[] = [
  { path: '/', labelKey: 'nav_dashboard', icon: <LayoutDashboard size={20} /> },
  { path: '/invoices', labelKey: 'nav_invoices_archive', icon: <FileArchive size={20} /> },
  { path: '/clients', labelKey: 'nav_clients', icon: <Users size={20} /> },
  { path: '/items', labelKey: 'nav_items', icon: <Package size={20} /> },
  { path: '/invoice/new', labelKey: 'nav_new_invoice', icon: <FileText size={20} /> },
];

export const SETTINGS_LINK: NavLink = { path: '/settings', labelKey: 'nav_settings', icon: <SettingsIcon size={20} /> };

export const INITIAL_STATE: AppState = {
  ownerProfile: {
    name: '',
    email: '',
    phone: '',
    address: '',
    logoUrl: '',
  },
  clients: [],
  items: [],
  invoices: [],
  settings: {
    theme: 'light',
    language: 'fr',
    currency: { symbol: 'د.م.', code: 'MAD' },
  },
};