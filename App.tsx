import React, { useState, useMemo } from 'react';
import type { GameType, UserProfile } from './types';
import { GAMES } from './constants';
import { GameCard } from './components/GameCard';
import { ChevronLeftIcon } from './components/icons/ChevronLeftIcon';
import { SparklesIcon } from './components/icons/SparklesIcon';
import { useProfiles } from './hooks/useProfiles';
import { ProfileHeader } from './components/ProfileHeader';
import { useLanguage } from './language/LanguageContext';
import { LanguageSelector } from './components/LanguageSelector';
import { TagList } from './components/TagList';
import { BadgeCollectionScreen } from './components/BadgeCollectionScreen';
import { SettingsMenu } from './components/SettingsMenu';
import { ToastContainer } from './components/Toast';
import { LoginScreen } from './components/LoginScreen';

const AppContent: React.FC = () => {
  const [selectedGameId, setSelectedGameId] = useState<GameType | null>(null);
  const [selectedTag, setSelectedTag] = useState<string>('All');
  const [isBadgeCollectionVisible, setIsBadgeCollectionVisible] = useState(false);
  const [isSettingsVisible, setIsSettingsVisible] = useState(false);
  const { activeProfile, updateGameProgress, resetActiveProfileProgress } = useProfiles();
  const { t } = useLanguage();

  const handleSelectGame = (id: GameType) => {
    setSelectedGameId(id);
  };

  const handleBackToMenu = () => {
    setSelectedGameId(null);
  };

  const selectedGame = GAMES.find(game => game.id === selectedGameId);

  const allTags = useMemo(() => Array.from(new Set(GAMES.flatMap(game => game.tags))), []);

  const filteredGames = useMemo(() => {
    if (selectedTag === 'All') {
      return GAMES;
    }
    return GAMES.filter(game => game.tags.includes(selectedTag));
  }, [selectedTag]);

  if (!activeProfile) {
    return null; // Should be handled by the main App component
  }

  return (
    <div className="min-h-screen bg-gray-50 from-cyan-50 to-blue-100 bg-gradient-to-br text-gray-800">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-8 relative flex justify-center items-center">
          <div className="absolute left-0 top-1/2 -translate-y-1/2 flex items-center gap-4">
             {selectedGame ? (
                <button
                  onClick={handleBackToMenu}
                  className="flex items-center text-lg font-semibold text-gray-500 hover:text-gray-800 transition-colors z-10"
                >
                  <ChevronLeftIcon className="w-6 h-6 mr-1 rtl-flip" />
                  {t('backToGames')}
                </button>
              ) : (
                <LanguageSelector />
              ) }
          </div>

          <div className="flex-grow">
              <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 inline-flex items-center">
                 <SparklesIcon className="w-10 h-10 text-yellow-400 mx-3" />
                 {t('appTitle')}
                 <SparklesIcon className="w-10 h-10 text-yellow-400 mx-3" />
              </h1>
              <p className="mt-2 text-lg text-gray-600">{t('appSubtitle')}</p>
          </div>
          
          <div className="absolute right-0 top-1/2 -translate-y-1/2">
            {!selectedGame && (
                <ProfileHeader 
                    onBadgesClick={() => setIsBadgeCollectionVisible(true)}
                    onSettingsClick={() => setIsSettingsVisible(true)}
                />
            )}
          </div>
        </header>

        <main>
          {selectedGame ? (
            <div className="flex flex-col items-center justify-center">
                <selectedGame.component 
                    onGameEnd={handleBackToMenu}
                    color={selectedGame.color}
                />
            </div>
          ) : (
            <>
              <TagList 
                tags={allTags}
                selectedTag={selectedTag}
                onSelectTag={setSelectedTag}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mt-8">
                {filteredGames.map((game) => (
                  <GameCard 
                      key={game.id} 
                      game={game} 
                      onSelect={handleSelectGame}
                      progress={activeProfile.progress.games[game.id]}
                  />
                ))}
              </div>
            </>
          )}
        </main>
        {isBadgeCollectionVisible && (
            <BadgeCollectionScreen onClose={() => setIsBadgeCollectionVisible(false)} />
        )}
        {isSettingsVisible && (
            <SettingsMenu onClose={() => setIsSettingsVisible(false)} />
        )}
      </div>
    </div>
  );
};

const App: React.FC = () => {
    const { activeProfile } = useProfiles();
    
    return (
      <>
        <ToastContainer />
        {activeProfile ? <AppContent /> : <LoginScreen />}
      </>
    );
};

export default App;