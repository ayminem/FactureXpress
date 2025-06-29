
import React from 'react';
import { NavLink } from 'react-router-dom';
import { X } from 'lucide-react';
import { NAV_LINKS, SETTINGS_LINK } from '../../constants';
import { cn } from '../../lib/utils';
import { useAppContext } from '../../contexts/AppContext';
import { t } from '../../lib/i18n';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, setIsOpen }) => {
    const { state } = useAppContext();
    const { language } = state.settings;

  return (
    <>
      <div
        className={cn(
          'fixed inset-0 bg-black/30 z-40 transition-opacity duration-300 lg:hidden',
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        onClick={() => setIsOpen(false)}
      ></div>
      <aside
        className={cn(
          'fixed top-0 h-full w-64 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-lg border-r border-zinc-200 dark:border-zinc-800 z-50 flex flex-col p-4 transition-transform duration-300 lg:relative lg:bg-white dark:lg:bg-zinc-900 lg:h-full lg:w-60 lg:rounded-2xl lg:p-4 lg:transform-none lg:border lg:border-zinc-200 dark:lg:border-zinc-800',
          'transform',
          isOpen ? 'translate-x-0' : (language === 'ar' ? 'translate-x-full' : '-translate-x-full')
        )}
      >
        <div className="flex items-center justify-between mb-8 lg:mb-10">
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-r from-indigo-500 to-cyan-400 p-2 rounded-lg shadow-md">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M14 2V8H20" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M16 13H8" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M16 17H8" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M10 9H8" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
            </div>
            <span className="text-xl font-bold text-zinc-800 dark:text-zinc-100">Facturexpress</span>
          </div>
          <button onClick={() => setIsOpen(false)} className="lg:hidden text-zinc-500 dark:text-zinc-400">
            <X size={24} />
          </button>
        </div>
        
        <nav className="flex-1 flex flex-col justify-between">
          <ul className="space-y-2">
            {NAV_LINKS.map(link => (
              <li key={link.path}>
                <NavLink
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-gradient-to-r from-indigo-500 to-cyan-400 text-white shadow-md'
                        : 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                    )
                  }
                >
                  {link.icon}
                  <span>{t(link.labelKey, language)}</span>
                </NavLink>
              </li>
            ))}
          </ul>
          
          <ul>
            <li>
                <NavLink
                  to={SETTINGS_LINK.path}
                  onClick={() => setIsOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100'
                        : 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                    )
                  }
                >
                  {SETTINGS_LINK.icon}
                  <span>{t(SETTINGS_LINK.labelKey, language)}</span>
                </NavLink>
            </li>
          </ul>
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
