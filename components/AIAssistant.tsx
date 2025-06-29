
import React, { useState } from 'react';
import { Wand2 } from 'lucide-react';
import toast from 'react-hot-toast';

import { Button } from './ui/Button';
import { Input } from './ui/Input';
import Modal from './ui/Modal';
import { generateWithGemini } from '../services/geminiService';
import { useAppContext } from '../contexts/AppContext';
import { t } from '../lib/i18n';

interface AIAssistantProps {
  promptContext: string;
  onGeneratedText: (text: string) => void;
}

const AIAssistant: React.FC<AIAssistantProps> = ({ promptContext, onGeneratedText }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { state } = useAppContext();
  const lang = state.settings.language;

  const handleGenerate = async () => {
    if (!prompt) {
      toast.error(t('toast_error_required', lang).replace('{field}', 'Prompt'));
      return;
    }
    setIsLoading(true);
    toast.loading(t('toast_ai_generating', lang));
    try {
      const fullPrompt = `Based on the following context: "${promptContext}", write a professional item description for: "${prompt}". Keep it concise and clear.`;
      const result = await generateWithGemini(fullPrompt);
      onGeneratedText(result);
      setIsOpen(false);
      toast.dismiss();
      toast.success(t('toast_ai_success', lang));
    } catch (error) {
      console.error('AI Assistant Error:', error);
      toast.dismiss();
      toast.error(t('toast_ai_error', lang));
    } finally {
      setIsLoading(false);
      setPrompt('');
    }
  };

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 text-indigo-500 dark:text-indigo-400"
      >
        <Wand2 size={16} />
        <span>{t('ai_assistant_btn', lang)}</span>
      </Button>
      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title={t('ai_title', lang)}>
        <div className="space-y-4">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            {t('ai_desc', lang)}
          </p>
          <p className="text-xs text-zinc-500">
            <strong>{t('ai_context', lang)}</strong> "{promptContext}"
          </p>
          <Input
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={t('ai_prompt_placeholder', lang)}
          />
        </div>
        <div className="mt-6 flex justify-end">
          <Button onClick={handleGenerate} isLoading={isLoading}>
            {t('ai_generate_btn', lang)}
          </Button>
        </div>
      </Modal>
    </>
  );
};

export default AIAssistant;
