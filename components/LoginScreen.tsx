import React, { useState } from 'react';
import { useProfiles } from '../hooks/useProfiles';
import { useLanguage } from '../language/LanguageContext';
import { SparklesIcon } from './icons/SparklesIcon';
import { ALL_AVATARS } from '../constants/avatars';
import { Avatar } from './Avatar';
import { useSounds } from '../hooks/useSounds';
import { useToast } from '../hooks/useToast';
import { generateAvatar } from '../services/geminiService';
import { GenerateIcon } from './icons/GenerateIcon';
import { EyeIcon } from './icons/EyeIcon';
import { EyeOffIcon } from './icons/EyeOffIcon';

const AVATAR_STYLES = [
    { id: 'cartoon', labelKey: 'styleCartoon' },
    { id: 'pixel_art', labelKey: 'stylePixelArt' },
    { id: '3d', labelKey: 'style3D' },
    { id: 'sketch', labelKey: 'styleSketch' },
    { id: 'origami', labelKey: 'styleOrigami' },
    { id: 'clay', labelKey: 'styleClay' },
];

export const LoginScreen: React.FC = () => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [selectedAvatarId, setSelectedAvatarId] = useState(ALL_AVATARS[0].id);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // Avatar generation state
  const [avatarPrompt, setAvatarPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedAvatar, setGeneratedAvatar] = useState<string | null>(null);
  const [avatarStyle, setAvatarStyle] = useState('cartoon');
  
  const { profiles, login, createProfile } = useProfiles();
  const { t, language } = useLanguage();
  const { playSound } = useSounds();
  const { addToast } = useToast();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    playSound('click');
    const success = login(name, password);
    if (!success) {
      addToast(t('loginFailed'), 'error');
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    playSound('click');
    if (password !== confirmPassword) {
      addToast(t('passwordsDoNotMatch'), 'error');
      return;
    }
    if (profiles.some(p => p.name.toLowerCase() === name.trim().toLowerCase())) {
        addToast(t('nameTaken'), 'error');
        return;
    }
    const newId = createProfile({ name: name.trim(), avatarId: selectedAvatarId, password });
    if (newId) {
        addToast(t('registerSuccess'), 'success');
    } else {
        addToast(t('registerFailed'), 'error');
    }
  };
  
  const handleGenerateAvatar = async () => {
    if (!avatarPrompt.trim()) return;
    setIsGenerating(true);
    setGeneratedAvatar(null);
    playSound('click');
    try {
      const imageData = await generateAvatar(avatarPrompt, avatarStyle, language);
      setGeneratedAvatar(imageData);
      setSelectedAvatarId(imageData);
    } catch (error) {
      console.error(error);
      addToast(error instanceof Error ? error.message : 'Failed to generate', 'error');
    } finally {
      setIsGenerating(false);
    }
  }
  
  const toggleMode = () => {
    playSound('click');
    setName('');
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setShowConfirmPassword(false);
    setMode(prev => prev === 'login' ? 'register' : 'login');
  };

  return (
    <div className="min-h-screen bg-gray-50 from-cyan-50 to-blue-100 bg-gradient-to-br flex flex-col items-center justify-center p-4">
       <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8 animate-fade-in-up">
        <header className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900 inline-flex items-center">
            <SparklesIcon className="w-8 h-8 text-yellow-400 mx-2" />
            {mode === 'login' ? t('loginTitle') : t('registerTitle')}
            <SparklesIcon className="w-8 h-8 text-yellow-400 mx-2" />
          </h1>
        </header>

        <form onSubmit={mode === 'login' ? handleLogin : handleRegister}>
           <div className="mb-4">
            <label htmlFor="profileName" className="block text-lg font-bold text-gray-700 mb-2">
              {t('profileNameLabel')}
            </label>
            <input
              id="profileName"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('profileNamePlaceholder')}
              className="w-full px-4 py-3 text-lg border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
              required
              autoCapitalize="none"
            />
          </div>
           <div className="mb-6 relative">
            <label htmlFor="password" className="block text-lg font-bold text-gray-700 mb-2">
              {t('passwordLabel')}
            </label>
            <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 text-lg border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition pr-12 rtl:pr-4 rtl:pl-12"
                  required
                />
                <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 rtl:right-auto rtl:left-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                >
                    {showPassword ? <EyeOffIcon className="w-6 h-6" /> : <EyeIcon className="w-6 h-6" />}
                </button>
            </div>
          </div>

          {mode === 'register' && (
            <>
             <div className="mb-6">
                <label htmlFor="confirmPassword" className="block text-lg font-bold text-gray-700 mb-2">
                  {t('confirmPasswordLabel')}
                </label>
                <div className="relative">
                    <input
                      id="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-4 py-3 text-lg border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition pr-12 rtl:pr-4 rtl:pl-12"
                      required
                    />
                    <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 rtl:right-auto rtl:left-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                    >
                        {showConfirmPassword ? <EyeOffIcon className="w-6 h-6" /> : <EyeIcon className="w-6 h-6" />}
                    </button>
                </div>
              </div>
              <div className="mb-6">
                <label className="block text-lg font-bold text-gray-700 mb-3">
                  {t('selectAvatar')}
                </label>
                <div className="avatar-select-grid mb-6">
                  {ALL_AVATARS.map(avatar => {
                    const AvatarComponent = avatar.component;
                    return (
                      <button
                        key={avatar.id}
                        type="button"
                        onClick={() => setSelectedAvatarId(avatar.id)}
                        className={`p-2 rounded-full transition-all duration-200 ${selectedAvatarId === avatar.id ? 'ring-4 ring-blue-500' : 'ring-2 ring-transparent hover:ring-gray-300'}`}
                      >
                        <div className="bg-gray-100 rounded-full"><AvatarComponent /></div>
                      </button>
                    )
                  })}
                </div>
                
                <div className="border-t pt-6">
                    <label className="block text-lg font-bold text-gray-700 mb-3">
                        {t('generateAvatarTitle')}
                    </label>
                     <div className="mb-3">
                         <label className="block text-sm font-semibold text-gray-600 mb-2">{t('selectAvatarStyle')}</label>
                         <div className="flex flex-wrap gap-2">
                            {AVATAR_STYLES.map(style => (
                                <button
                                    key={style.id}
                                    type="button"
                                    onClick={() => setAvatarStyle(style.id)}
                                    className={`px-3 py-1 rounded-full text-sm font-semibold transition-colors duration-200 border ${avatarStyle === style.id ? 'bg-purple-500 text-white border-purple-500' : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-100'}`}
                                >
                                    {t(style.labelKey as any)}
                                </button>
                            ))}
                         </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={avatarPrompt}
                        onChange={(e) => setAvatarPrompt(e.target.value)}
                        placeholder={t('avatarPromptPlaceholder')}
                        className="flex-grow px-4 py-3 text-sm md:text-base border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                      />
                      <button
                        type="button"
                        onClick={handleGenerateAvatar}
                        disabled={isGenerating || !avatarPrompt.trim()}
                        className="flex items-center gap-2 px-4 py-3 font-semibold text-white bg-purple-500 rounded-lg hover:bg-purple-600 transition-colors disabled:bg-gray-400 whitespace-nowrap"
                      >
                        <GenerateIcon className="w-5 h-5" />
                        {isGenerating ? t('generating') : t('generate')}
                      </button>
                    </div>
                    {(isGenerating || generatedAvatar) && (
                      <div className="mt-4 flex justify-center">
                        <div
                          onClick={() => generatedAvatar && setSelectedAvatarId(generatedAvatar)}
                          className={`relative p-2 rounded-full cursor-pointer transition-all duration-200 ${selectedAvatarId === generatedAvatar ? 'ring-4 ring-blue-500' : 'ring-2 ring-transparent'}`}
                        >
                          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center">
                          {isGenerating ? (
                            <div className="w-10 h-10 border-4 border-purple-200 border-t-purple-500 rounded-full animate-spin"></div>
                          ) : generatedAvatar ? (
                             <Avatar avatarId={generatedAvatar} />
                          ): null}
                          </div>
                        </div>
                      </div>
                    )}
                </div>
              </div>
            </>
          )}
          
          <button
            type="submit"
            disabled={!name.trim() || !password.trim()}
            className="w-full px-8 py-4 mb-4 font-bold text-white bg-blue-500 rounded-lg hover:bg-blue-600 transition-colors disabled:bg-gray-400"
          >
              {mode === 'login' ? t('loginButton') : t('registerButton')}
          </button>
        </form>

        <div className="text-center">
            <button onClick={toggleMode} className="text-sm text-blue-500 hover:underline">
                {mode === 'login' ? t('dontHaveAccount') : t('alreadyHaveAccount')}
            </button>
        </div>
      </div>
    </div>
  );
};