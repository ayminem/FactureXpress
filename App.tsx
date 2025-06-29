
import React, { useEffect, useState, useMemo, useRef } from 'react';
import { HashRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Sun, Moon, Menu, Globe, Check } from 'lucide-react';

import { useAppContext } from './contexts/AppContext';
import Sidebar from './components/layout/Sidebar';
import Dashboard from './pages/Dashboard';
import Clients from './pages/Clients';
import Items from './pages/Items';
import InvoicesArchive from './pages/InvoicesArchive';
import CreateInvoiceWizard from './pages/CreateInvoiceWizard';
import InvoicePreview from './pages/InvoicePreview';
import Settings from './pages/Settings';
import { NAV_LINKS } from './constants';
import { t } from './lib/i18n';
import { cn } from './lib/utils';
import { Language } from './types';

function AppRouter() {
  const { state } = useAppContext();
  const navigate = useNavigate();

  useEffect(() => {
    // Guided Onboarding: Redirect to profile setup if owner info is missing
    if (!state.ownerProfile.name) {
      navigate('/settings');
    }
  }, [state.ownerProfile.name, navigate]);

  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/clients" element={<Clients />} />
      <Route path="/items" element={<Items />} />
      <Route path="/invoices" element={<InvoicesArchive />} />
      <Route path="/invoice/new" element={<CreateInvoiceWizard />} />
      <Route path="/invoice/:id" element={<InvoicePreview />} />
      <Route path="/settings" element={<Settings />} />
    </Routes>
  );
}

function App() {
  const { state } = useAppContext();
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const root = window.document.documentElement;
    const isDark =
      state.settings.theme === 'dark' ||
      (state.settings.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    root.classList.toggle('dark', isDark);
    document.body.dir = state.settings.language === 'ar' ? 'rtl' : 'ltr';
  }, [state.settings.theme, state.settings.language]);
  
  return (
    <HashRouter>
      <div className="font-sans">
        <Toaster position="top-center" reverseOrder={false} />
        <div className="fixed inset-0 -z-10 h-full w-full bg-zinc-50 dark:bg-zinc-950">
           <div className="fixed inset-0 -z-10 h-full w-full bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px]"></div>
           <div className="fixed inset-0 -z-20 h-full w-full bg-gradient-to-tr from-indigo-100 via-sky-100 to-emerald-100 dark:from-indigo-900/30 dark:via-sky-900/30 dark:to-emerald-900/30 animate-aurora"></div>
        </div>
        
        <div className="flex h-screen w-full p-2 lg:p-4 gap-2 lg:gap-4">
          <Sidebar isOpen={isSidebarOpen} setIsOpen={setSidebarOpen} />
          
          <main className="flex-1 flex flex-col h-full overflow-hidden">
            <Header onMenuClick={() => setSidebarOpen(true)} />
            <div className="flex-1 overflow-y-auto rounded-2xl bg-white/80 dark:bg-zinc-900/80 backdrop-blur-lg border border-zinc-200 dark:border-zinc-800 p-4 md:p-6 lg:p-8 custom-scrollbar">
              <AppRouter />
            </div>
          </main>
        </div>
      </div>
    </HashRouter>
  );
}

function Header({ onMenuClick }: { onMenuClick: () => void; }) {
    const location = useLocation();
    const { state, dispatch } = useAppContext();
    const [isLangMenuOpen, setLangMenuOpen] = useState(false);
    const langMenuRef = useRef<HTMLDivElement>(null);
    const currentPage = useMemo(() => NAV_LINKS.find(link => link.path === location.pathname), [location.pathname]);

    const toggleTheme = () => {
        const newTheme = state.settings.theme === 'light' ? 'dark' : 'light';
        dispatch({ type: 'UPDATE_SETTINGS', payload: { ...state.settings, theme: newTheme } });
    };

    const changeLanguage = (lang: Language) => {
        dispatch({ type: 'UPDATE_SETTINGS', payload: { ...state.settings, language: lang } });
        setLangMenuOpen(false);
    }

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (langMenuRef.current && !langMenuRef.current.contains(event.target as Node)) {
                setLangMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const languages: { code: Language, name: string }[] = [
      { code: 'en', name: 'English' },
      { code: 'fr', name: 'Français' },
      { code: 'ar', name: 'العربية' }
    ];

    return (
        <header className="flex-shrink-0 flex items-center justify-between p-4 lg:hidden">
            <div className="flex items-center gap-2">
                <button onClick={onMenuClick} className="text-zinc-600 dark:text-zinc-300">
                    <Menu size={24} />
                </button>
                <h1 className="text-xl font-bold text-zinc-800 dark:text-zinc-100">
                  {currentPage?.labelKey ? t(currentPage.labelKey, state.settings.language) : 'Facturexpress'}
                </h1>
            </div>
            <div className="flex items-center gap-1">
                <div className="relative" ref={langMenuRef}>
                    <button
                        onClick={() => setLangMenuOpen(v => !v)}
                        className="p-2 rounded-full text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800"
                    >
                        <Globe size={20} />
                    </button>
                    {isLangMenuOpen && (
                        <div className="absolute top-full rtl:left-0 ltr:right-0 mt-2 w-36 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg shadow-lg z-10">
                            {languages.map(lang => (
                                <button key={lang.code} onClick={() => changeLanguage(lang.code)} className="flex items-center justify-between w-full px-3 py-2 text-sm text-left hover:bg-zinc-100 dark:hover:bg-zinc-700">
                                    <span className="text-zinc-800 dark:text-zinc-200">{lang.name}</span>
                                    {state.settings.language === lang.code && <Check size={16} className="text-indigo-500" />}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
                 <button
                    onClick={toggleTheme}
                    className="p-2 rounded-full text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800"
                >
                    {state.settings.theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                </button>
            </div>
        </header>
    );
}

export default App;
