import React from 'react';
import type { GameInfo } from './types';
import { MathIcon } from './components/icons/MathIcon';
import { StoryIcon } from './components/icons/StoryIcon';
import { VocabIcon } from './components/icons/VocabIcon';
import { GeoIcon } from './components/icons/GeoIcon';
import { MathWiz } from './games/MathWiz';
import { StorySpeller } from './games/StorySpeller';
import { WordWeaver } from './games/WordWeaver';
import { GeoQuest } from './games/GeoQuest';
import { OnlineSafetyIcon } from './components/icons/OnlineSafetyIcon';
import { OnlineSafetyQuest } from './games/OnlineSafetyQuest';
import { CyberSleuthIcon } from './components/icons/CyberSleuthIcon';
import { CyberSleuth } from './games/CyberSleuth';
import { PrivacyProtectorIcon } from './components/icons/PrivacyProtectorIcon';
import { PrivacyProtector } from './games/PrivacyProtector';
import { MazeMuncherIcon } from './components/icons/MazeMuncherIcon';
import { MazeMuncher } from './games/MazeMuncher';
import { CosmicDefenderIcon } from './components/icons/CosmicDefenderIcon';
import { CosmicDefender } from './games/CosmicDefender';
import { PixelPythonIcon } from './components/icons/PixelPythonIcon';
import { PixelPython } from './games/PixelPython';

export const GAMES: GameInfo[] = [
  {
    id: 'MathWiz',
    titleKey: 'mathWizTitle',
    descriptionKey: 'mathWizDescription',
    icon: <MathIcon />,
    color: '#3b82f6', // blue-500
    component: MathWiz,
    tags: ['Math'],
  },
  {
    id: 'StorySpeller',
    titleKey: 'storySpellerTitle',
    descriptionKey: 'storySpellerDescription',
    icon: <StoryIcon />,
    color: '#16a34a', // green-600
    component: StorySpeller,
    tags: ['Reading'],
  },
  {
    id: 'WordWeaver',
    titleKey: 'wordWeaverTitle',
    descriptionKey: 'wordWeaverDescription',
    icon: <VocabIcon />,
    color: '#f97316', // orange-500
    component: WordWeaver,
    tags: ['Reading'],
  },
  {
    id: 'GeoQuest',
    titleKey: 'geoQuestTitle',
    descriptionKey: 'geoQuestDescription',
    icon: <GeoIcon />,
    color: '#8b5cf6', // violet-500
    component: GeoQuest,
    tags: ['Geography'],
  },
  {
    id: 'OnlineSafetyQuest',
    titleKey: 'onlineSafetyQuestTitle',
    descriptionKey: 'onlineSafetyQuestDescription',
    icon: <OnlineSafetyIcon />,
    color: '#14b8a6', // teal-500
    component: OnlineSafetyQuest,
    tags: ['Safety'],
  },
  {
    id: 'CyberSleuth',
    titleKey: 'cyberSleuthTitle',
    descriptionKey: 'cyberSleuthDescription',
    icon: <CyberSleuthIcon />,
    color: '#4f46e5', // indigo-600
    component: CyberSleuth,
    tags: ['Safety'],
  },
  {
    id: 'PrivacyProtector',
    titleKey: 'privacyProtectorTitle',
    descriptionKey: 'privacyProtectorDescription',
    icon: <PrivacyProtectorIcon />,
    color: '#7e22ce', // purple-700
    component: PrivacyProtector,
    tags: ['Safety'],
  },
  {
    id: 'MazeMuncher',
    titleKey: 'mazeMuncherTitle',
    descriptionKey: 'mazeMuncherDescription',
    icon: <MazeMuncherIcon />,
    color: '#db2777', // pink-600
    component: MazeMuncher,
    tags: ['Arcade'],
  },
  {
    id: 'PixelPython',
    titleKey: 'pixelPythonTitle',
    descriptionKey: 'pixelPythonDescription',
    icon: <PixelPythonIcon />,
    color: '#65a30d', // lime-600
    component: PixelPython,
    tags: ['Arcade'],
  },
  {
    id: 'CosmicDefender',
    titleKey: 'cosmicDefenderTitle',
    descriptionKey: 'cosmicDefenderDescription',
    icon: <CosmicDefenderIcon />,
    color: '#22d3ee', // cyan-400
    component: CosmicDefender,
    tags: ['Arcade'],
  },
];