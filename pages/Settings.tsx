
import React, { useState, useRef } from 'react';
import toast from 'react-hot-toast';
import { User, Palette, Globe, Database, Upload, Download, Image as ImageIcon, Sun, Moon, Laptop } from 'lucide-react';
import { useAppContext } from '../contexts/AppContext';
import { AppState, OwnerProfile, AppSettings } from '../types';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '../components/ui/Card';
import { cn } from '../lib/utils';
import { t } from '../lib/i18n';

const Settings: React.FC = () => {
  const { state } = useAppContext();
  const lang = state.settings.language;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-zinc-800 dark:text-zinc-100">{t('settings_title', lang)}</h1>
        <p className="text-zinc-500 dark:text-zinc-400">{t('settings_subtitle', lang)}</p>
      </div>

      <div className="space-y-8">
        <ProfileSettings />
        <AppearanceSettings />
        <LocalizationSettings />
        <DataSettings />
      </div>
    </div>
  );
};

const SettingsCard: React.FC<{title: string, description: string, icon: React.ReactNode, children: React.ReactNode}> = ({ title, description, icon, children }) => (
    <Card>
        <CardHeader className="flex flex-row items-start gap-4 space-y-0">
            <div className="p-3 rounded-lg bg-zinc-100 dark:bg-zinc-800">
                {icon}
            </div>
            <div>
                <CardTitle>{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
            </div>
        </CardHeader>
        <CardContent>
            {children}
        </CardContent>
    </Card>
)

const ProfileSettings = () => {
  const { state, dispatch } = useAppContext();
  const lang = state.settings.language;
  const [profile, setProfile] = useState<OwnerProfile>(state.ownerProfile);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfile(prev => ({ ...prev, logoUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    dispatch({ type: 'UPDATE_OWNER_PROFILE', payload: profile });
    toast.success(t('toast_success_profile_updated', lang));
  };

  return (
    <SettingsCard 
        title={t('settings_profile_title', lang)} 
        description={t('settings_profile_subtitle', lang)}
        icon={<User className="text-zinc-600 dark:text-zinc-300" />}
    >
      <div className="space-y-4 pt-4">
        <Input name="name" placeholder={t('settings_profile_name', lang)} value={profile.name} onChange={handleChange} />
        <Input name="email" type="email" placeholder={t('email', lang)} value={profile.email} onChange={handleChange} />
        <Input name="phone" type="tel" placeholder={t('phone', lang)} value={profile.phone} onChange={handleChange} />
        <textarea name="address" placeholder={t('address', lang)} rows={3} value={profile.address} onChange={handleChange} className="w-full rounded-md border border-zinc-300 bg-transparent dark:border-zinc-700 px-3 py-2 text-sm text-zinc-800 dark:text-zinc-200 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-400" />
        
        <div>
          <label className="text-sm font-medium">{t('settings_profile_logo', lang)}</label>
          <div className="mt-1 flex items-center gap-4">
            <div className="w-20 h-20 rounded-md bg-zinc-200 dark:bg-zinc-800 flex-shrink-0 flex items-center justify-center">
              {profile.logoUrl ? (
                <img src={profile.logoUrl} alt="Logo" className="w-full h-full object-contain rounded-md" />
              ) : (
                <ImageIcon className="h-8 w-8 text-zinc-400" />
              )}
            </div>
            <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
            <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()}>
              <Upload className="ltr:mr-2 rtl:ml-2 h-4 w-4" />
              {profile.logoUrl ? t('settings_profile_change_logo', lang) : t('settings_profile_upload_logo', lang)}
            </Button>
          </div>
        </div>
        
        <div className="flex justify-end">
          <Button onClick={handleSave}>{t('settings_profile_save', lang)}</Button>
        </div>
      </div>
    </SettingsCard>
  );
};

const AppearanceSettings = () => {
    const { state, dispatch } = useAppContext();
    const lang = state.settings.language;

    const handleThemeChange = (theme) => {
        dispatch({ type: 'UPDATE_SETTINGS', payload: { ...state.settings, theme }});
    }

    const themes = [
      { name: 'light', label: t('settings_theme_light', lang), icon: <Sun /> },
      { name: 'dark', label: t('settings_theme_dark', lang), icon: <Moon /> },
      { name: 'system', label: t('settings_theme_system', lang), icon: <Laptop /> }
    ];

    return (
        <SettingsCard 
            title={t('settings_appearance_title', lang)} 
            description={t('settings_appearance_subtitle', lang)}
            icon={<Palette className="text-zinc-600 dark:text-zinc-300" />}
        >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
                {themes.map(theme => (
                    <button key={theme.name} onClick={() => handleThemeChange(theme.name)} className={cn(
                        'p-4 border-2 rounded-lg text-center transition-all duration-200', 
                        state.settings.theme === theme.name 
                            ? 'border-indigo-500 ring-2 ring-indigo-500/50 bg-indigo-50 dark:bg-indigo-900/20' 
                            : 'border-zinc-300 dark:border-zinc-700 hover:border-indigo-400 dark:hover:border-indigo-500'
                    )}>
                        <div className="flex justify-center mb-2 text-zinc-600 dark:text-zinc-300">{theme.icon}</div>
                        <span className="font-medium text-zinc-700 dark:text-zinc-200">{theme.label}</span>
                    </button>
                ))}
            </div>
        </SettingsCard>
    );
}

const LocalizationSettings = () => {
    const { state, dispatch } = useAppContext();
    const lang = state.settings.language;

    const handleSettingsChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const {name, value} = e.target;
        if (name === 'language') {
            dispatch({ type: 'UPDATE_SETTINGS', payload: { ...state.settings, language: value as 'en' | 'fr' | 'ar' } });
            toast.success(t('toast_success_updated', lang).replace('{item}', t('settings_localization_lang', lang)));
        } else {
            const [symbol, code] = value.split(',');
            dispatch({ type: 'UPDATE_SETTINGS', payload: { ...state.settings, currency: { symbol, code } } });
            toast.success(t('toast_success_updated', lang).replace('{item}', t('settings_localization_currency', lang)));
        }
    }
    
    const selectClasses = "w-full h-10 rounded-md border border-zinc-300 bg-transparent dark:border-zinc-700 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 text-zinc-800 dark:text-zinc-200";

    return (
        <SettingsCard
            title={t('settings_localization_title', lang)}
            description={t('settings_localization_subtitle', lang)}
            icon={<Globe className="text-zinc-600 dark:text-zinc-300" />}
        >
            <div className="grid md:grid-cols-2 gap-6 pt-4">
                <div>
                    <label className="block text-sm font-medium mb-1">{t('settings_localization_lang', lang)}</label>
                    <select name="language" value={state.settings.language} onChange={handleSettingsChange} className={selectClasses}>
                        <option value="en" className="text-zinc-800">{t('settings_localization_lang_en', lang)}</option>
                        <option value="fr" className="text-zinc-800">{t('settings_localization_lang_fr', lang)}</option>
                        <option value="ar" className="text-zinc-800">{t('settings_localization_lang_ar', lang)}</option>
                    </select>
                </div>
                 <div>
                    <label className="block text-sm font-medium mb-1">{t('settings_localization_currency', lang)}</label>
                    <select name="currency" value={`${state.settings.currency.symbol},${state.settings.currency.code}`} onChange={handleSettingsChange} className={selectClasses}>
                        <option value="$,USD" className="text-zinc-800">USD ($)</option>
                        <option value="€,EUR" className="text-zinc-800">EUR (€)</option>
                        <option value="£,GBP" className="text-zinc-800">GBP (£)</option>
                        <option value="د.م.,MAD" className="text-zinc-800">MAD (د.م.)</option>
                        <option value="¥,JPY" className="text-zinc-800">JPY (¥)</option>
                    </select>
                </div>
            </div>
        </SettingsCard>
    )
}

const DataSettings = () => {
    const { state, dispatch } = useAppContext();
    const lang = state.settings.language;
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleBackup = () => {
        const dataStr = JSON.stringify(state, null, 2);
        const blob = new Blob([dataStr], {type: "application/json"});
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.download = `facturexpress_backup_${new Date().toISOString().split('T')[0]}.json`;
        link.href = url;
        link.click();
        URL.revokeObjectURL(url);
        toast.success(t('toast_success_backup', lang));
    }
    
    const handleRestore = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const restoredState = JSON.parse(event.target?.result as string) as AppState;
                // Basic validation
                if (restoredState.clients && restoredState.settings) {
                    dispatch({ type: 'SET_STATE', payload: restoredState });
                    toast.success(t('toast_success_restored', lang));
                } else {
                    toast.error(t('toast_error_backup_invalid', lang));
                }
            } catch (error) {
                toast.error(t('toast_error_backup_failed', lang));
            }
        };
        reader.readAsText(file);
        e.target.value = ''; // Reset file input
    }
    
    return (
        <SettingsCard
            title={t('settings_data_title', lang)}
            description={t('settings_data_subtitle', lang)}
            icon={<Database className="text-zinc-600 dark:text-zinc-300" />}
        >
            <div className="pt-4 space-y-4">
                <div className="p-4 border border-yellow-400/50 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg text-sm text-yellow-800 dark:text-yellow-300">
                    <strong className="font-semibold">{t('settings_data_important', lang).split(':')[0]}:</strong> {t('settings_data_important', lang).split(':')[1]}
                </div>
                <div className="flex gap-4">
                     <Button onClick={handleBackup} variant="secondary">
                        <Download className="ltr:mr-2 rtl:ml-2 h-4 w-4" />
                        {t('settings_data_backup', lang)}
                    </Button>
                     <Button onClick={() => fileInputRef.current?.click()} variant="secondary">
                        <Upload className="ltr:mr-2 rtl:ml-2 h-4 w-4" />
                        {t('settings_data_restore', lang)}
                    </Button>
                    <input type="file" ref={fileInputRef} onChange={handleRestore} accept="application/json" className="hidden" />
                </div>
            </div>
        </SettingsCard>
    )
}

export default Settings;
