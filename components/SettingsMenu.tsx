import React, { useState } from 'react';
import { useProfiles } from '../hooks/useProfiles';
import { useLanguage } from '../language/LanguageContext';
import { useSounds } from '../hooks/useSounds';
import { CloseIcon } from './icons/CloseIcon';
import { TrashIcon } from './icons/TrashIcon';
import { SparklesIcon } from './icons/SparklesIcon';
import { useToast } from '../hooks/useToast';
import { EyeIcon } from './icons/EyeIcon';
import { EyeOffIcon } from './icons/EyeOffIcon';

interface SettingsMenuProps {
  onClose: () => void;
}

type ModalState = 'main' | 'confirm-reset' | 'confirm-delete';

export const SettingsMenu: React.FC<SettingsMenuProps> = ({ onClose }) => {
  const { activeProfile, resetActiveProfileProgress, deleteProfile } = useProfiles();
  const { t } = useLanguage();
  const { playSound } = useSounds();
  const { addToast } = useToast();
  const [modalState, setModalState] = useState<ModalState>('main');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  if (!activeProfile) return null;

  const handleReset = () => {
    playSound('click');
    resetActiveProfileProgress();
    onClose();
  };

  const handleDelete = () => {
    playSound('click');
    if (deleteProfile(activeProfile.id, password)) {
      addToast(t('deleteProfileSuccess'), 'success');
      onClose(); // This will trigger logout via the context
    } else {
      addToast(t('deleteProfileFailed'), 'error');
    }
  };
  
  const handleClose = () => {
    playSound('click');
    onClose();
  };
  
  const renderMain = () => (
    <>
      <button
        onClick={() => setModalState('confirm-reset')}
        className="w-full text-left flex items-center gap-4 p-4 rounded-lg hover:bg-yellow-100 transition-colors"
      >
        <SparklesIcon className="w-6 h-6 text-yellow-600" />
        <span className="font-semibold text-yellow-800">{t('resetProgress')}</span>
      </button>
      <button
        onClick={() => setModalState('confirm-delete')}
        className="w-full text-left flex items-center gap-4 p-4 rounded-lg hover:bg-red-100 transition-colors"
      >
        <TrashIcon className="w-6 h-6 text-red-600" />
        <span className="font-semibold text-red-800">{t('deleteProfile')}</span>
      </button>
    </>
  );

  const renderConfirm = (
      title: string,
      message: string,
      onConfirm: () => void,
      confirmText: string,
      color: 'yellow' | 'red'
    ) => (
    <div className="p-4 text-center">
        <h3 className={`text-xl font-bold text-${color}-700`}>{title}</h3>
        <p className="my-4 text-gray-600">{message}</p>
        { color === 'red' && (
            <div className="mb-4 relative">
                 <div className="relative">
                    <input
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={t('passwordPlaceholder')}
                        className="w-full px-3 py-2 text-base border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition pr-10 rtl:pr-3 rtl:pl-10"
                        required
                    />
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 rtl:right-auto rtl:left-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                    >
                        {showPassword ? <EyeOffIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
                    </button>
                 </div>
            </div>
        )

        }
        <div className="flex justify-center gap-4">
            <button
                onClick={() => setModalState('main')}
                className="px-6 py-2 font-semibold text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300"
            >
                {t('cancel')}
            </button>
            <button
                onClick={onConfirm}
                disabled={color === 'red' && !password}
                className={`px-6 py-2 font-semibold text-white bg-${color}-600 rounded-lg hover:bg-${color}-700 disabled:bg-gray-400`}
            >
                {confirmText}
            </button>
        </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={handleClose}>
      <div
        className="bg-gray-100 rounded-2xl shadow-2xl w-full max-w-sm flex flex-col animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="p-4 border-b flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-800">{t('settings')}</h2>
          <button
            onClick={handleClose}
            className="p-2 rounded-full text-gray-500 hover:bg-gray-200"
            aria-label="Close"
          >
            <CloseIcon />
          </button>
        </header>
        <main className="p-2">
            {modalState === 'main' && renderMain()}
            {modalState === 'confirm-reset' && renderConfirm(t('resetProgress'), t('resetProgressConfirm'), handleReset, t('confirm'), 'yellow')}
            {modalState === 'confirm-delete' && renderConfirm(t('deleteProfile'), t('deleteProfileConfirm'), handleDelete, t('confirm'), 'red')}
        </main>
      </div>
    </div>
  );
};