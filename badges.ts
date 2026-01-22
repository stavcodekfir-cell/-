import React from 'react';
import type { Badge } from './types';
import { MathIcon } from './components/icons/MathIcon';
import { StoryIcon } from './components/icons/StoryIcon';
import { VocabIcon } from './components/icons/VocabIcon';
import { GeoIcon } from './components/icons/GeoIcon';
import { OnlineSafetyIcon } from './components/icons/OnlineSafetyIcon';
import { CyberSleuthIcon } from './components/icons/CyberSleuthIcon';
import { PrivacyProtectorIcon } from './components/icons/PrivacyProtectorIcon';
import { MazeMuncherIcon } from './components/icons/MazeMuncherIcon';
import { CosmicDefenderIcon } from './components/icons/CosmicDefenderIcon';
import { PixelPythonIcon } from './components/icons/PixelPythonIcon';

export const ALL_BADGES: Badge[] = [
  // Math Wiz Badges
  {
    id: 'math_first_play',
    nameKey: 'badgeMathFirstPlay',
    descriptionKey: 'badgeMathFirstPlayDescription',
    icon: React.createElement(MathIcon, {className: "w-8 h-8"}),
    game: 'MathWiz',
    condition: (p) => p.sessionsPlayed === 1,
  },
  {
    id: 'math_novice',
    nameKey: 'badgeMathNovice',
    descriptionKey: 'badgeMathNoviceDescription',
    icon: React.createElement(MathIcon, {className: "w-8 h-8"}),
    game: 'MathWiz',
    condition: (p) => p.correctAnswers >= 5,
  },
  {
    id: 'math_adept',
    nameKey: 'badgeMathAdept',
    descriptionKey: 'badgeMathAdeptDescription',
    icon: React.createElement(MathIcon, {className: "w-8 h-8"}),
    game: 'MathWiz',
    condition: (p) => p.correctAnswers >= 20,
  },
  // Story Speller Badges
  {
    id: 'story_starter',
    nameKey: 'badgeStoryStarter',
    descriptionKey: 'badgeStoryStarterDescription',
    icon: React.createElement(StoryIcon, {className: "w-8 h-8"}),
    game: 'StorySpeller',
    condition: (p) => p.correctAnswers >= 5,
  },
   {
    id: 'spelling_champ',
    nameKey: 'badgeSpellingChamp',
    descriptionKey: 'badgeSpellingChampDescription',
    icon: React.createElement(StoryIcon, {className: "w-8 h-8"}),
    game: 'StorySpeller',
    condition: (p) => p.correctAnswers >= 20,
  },
  // Word Weaver Badges
  {
    id: 'word_whisperer',
    nameKey: 'badgeWordWhisperer',
    descriptionKey: 'badgeWordWhispererDescription',
    icon: React.createElement(VocabIcon, {className: "w-8 h-8"}),
    game: 'WordWeaver',
    condition: (p) => p.correctAnswers >= 5,
  },
  {
    id: 'vocab_virtuoso',
    nameKey: 'badgeVocabVirtuoso',
    descriptionKey: 'badgeVocabVirtuosoDescription',
    icon: React.createElement(VocabIcon, {className: "w-8 h-8"}),
    game: 'WordWeaver',
    condition: (p) => p.correctAnswers >= 20,
  },
  // Geo Quest Badges
  {
    id: 'geo_scout',
    nameKey: 'badgeGeoScout',
    descriptionKey: 'badgeGeoScoutDescription',
    icon: React.createElement(GeoIcon, {className: "w-8 h-8"}),
    game: 'GeoQuest',
    condition: (p) => p.correctAnswers >= 5,
  },
  {
    id: 'world_explorer',
    nameKey: 'badgeWorldExplorer',
    descriptionKey: 'badgeWorldExplorerDescription',
    icon: React.createElement(GeoIcon, {className: "w-8 h-8"}),
    game: 'GeoQuest',
    condition: (p) => p.correctAnswers >= 20,
  },
  // Online Safety Quest Badges
  {
    id: 'digital_citizen',
    nameKey: 'badgeDigitalCitizen',
    descriptionKey: 'badgeDigitalCitizenDescription',
    icon: React.createElement(OnlineSafetyIcon, {className: "w-8 h-8"}),
    game: 'OnlineSafetyQuest',
    condition: (p) => p.correctAnswers >= 5,
  },
  {
    id: 'cyber_hero',
    nameKey: 'badgeCyberHero',
    descriptionKey: 'badgeCyberHeroDescription',
    icon: React.createElement(OnlineSafetyIcon, {className: "w-8 h-8"}),
    game: 'OnlineSafetyQuest',
    condition: (p) => p.correctAnswers >= 20,
  },
  // Cyber Sleuth Badges
  {
    id: 'cyber_first_play',
    nameKey: 'badgeCyberFirstPlay',
    descriptionKey: 'badgeCyberFirstPlayDescription',
    icon: React.createElement(CyberSleuthIcon, {className: "w-8 h-8"}),
    game: 'CyberSleuth',
    condition: (p) => p.sessionsPlayed === 1,
  },
  {
    id: 'tech_investigator',
    nameKey: 'badgeTechInvestigator',
    descriptionKey: 'badgeTechInvestigatorDescription',
    icon: React.createElement(CyberSleuthIcon, {className: "w-8 h-8"}),
    game: 'CyberSleuth',
    condition: (p) => p.correctAnswers >= 5,
  },
  {
    id: 'malware_master',
    nameKey: 'badgeMalwareMaster',
    descriptionKey: 'badgeMalwareMasterDescription',
    icon: React.createElement(CyberSleuthIcon, {className: "w-8 h-8"}),
    game: 'CyberSleuth',
    condition: (p) => p.correctAnswers >= 20,
  },
  // Privacy Protector Badges
  {
    id: 'privacy_first_play',
    nameKey: 'badgePrivacyFirstPlay',
    descriptionKey: 'badgePrivacyFirstPlayDescription',
    icon: React.createElement(PrivacyProtectorIcon, {className: "w-8 h-8"}),
    game: 'PrivacyProtector',
    condition: (p) => p.sessionsPlayed === 1,
  },
  {
    id: 'info_guardian',
    nameKey: 'badgeInfoGuardian',
    descriptionKey: 'badgeInfoGuardianDescription',
    icon: React.createElement(PrivacyProtectorIcon, {className: "w-8 h-8"}),
    game: 'PrivacyProtector',
    condition: (p) => p.correctAnswers >= 5,
  },
  {
    id: 'data_defender',
    nameKey: 'badgeDataDefender',
    descriptionKey: 'badgeDataDefenderDescription',
    icon: React.createElement(PrivacyProtectorIcon, {className: "w-8 h-8"}),
    game: 'PrivacyProtector',
    condition: (p) => p.correctAnswers >= 20,
  },
  // Maze Muncher Badges
  {
    id: 'muncher_initiate',
    nameKey: 'badgeMuncherInitiate',
    descriptionKey: 'badgeMuncherInitiateDescription',
    icon: React.createElement(MazeMuncherIcon, { className: "w-8 h-8" }),
    game: 'MazeMuncher',
    condition: (p) => p.sessionsPlayed === 1,
  },
  {
    id: 'dot_muncher',
    nameKey: 'badgeDotMuncher',
    descriptionKey: 'badgeDotMuncherDescription',
    icon: React.createElement(MazeMuncherIcon, { className: "w-8 h-8" }),
    game: 'MazeMuncher',
    condition: (p) => p.correctAnswers >= 150, // total dots collected
  },
  {
    id: 'ghost_hunter',
    nameKey: 'badgeGhostHunter',
    descriptionKey: 'badgeGhostHunterDescription',
    icon: React.createElement(MazeMuncherIcon, { className: "w-8 h-8" }),
    game: 'MazeMuncher',
    condition: (p) => (p.ghostsEaten || 0) >= 10,
  },
  // Pixel Python Badges
  {
    id: 'pixel_pilot',
    nameKey: 'badgePixelPilot',
    descriptionKey: 'badgePixelPilotDescription',
    icon: React.createElement(PixelPythonIcon, { className: "w-8 h-8" }),
    game: 'PixelPython',
    condition: (p) => p.sessionsPlayed === 1,
  },
  {
    id: 'byte_muncher',
    nameKey: 'badgeByteMuncher',
    descriptionKey: 'badgeByteMuncherDescription',
    icon: React.createElement(PixelPythonIcon, { className: "w-8 h-8" }),
    game: 'PixelPython',
    condition: (p) => p.correctAnswers >= 10,
  },
  {
    id: 'mega_serpent',
    nameKey: 'badgeMegaSerpent',
    descriptionKey: 'badgeMegaSerpentDescription',
    icon: React.createElement(PixelPythonIcon, { className: "w-8 h-8" }),
    game: 'PixelPython',
    condition: (p) => p.correctAnswers >= 25,
  },
  // Cosmic Defender Badges
  {
    id: 'rookie_pilot',
    nameKey: 'badgeRookiePilot',
    descriptionKey: 'badgeRookiePilotDescription',
    icon: React.createElement(CosmicDefenderIcon, { className: "w-8 h-8" }),
    game: 'CosmicDefender',
    condition: (p) => p.sessionsPlayed === 1,
  },
  {
    id: 'alien_hunter',
    nameKey: 'badgeAlienHunter',
    descriptionKey: 'badgeAlienHunterDescription',
    icon: React.createElement(CosmicDefenderIcon, { className: "w-8 h-8" }),
    game: 'CosmicDefender',
    condition: (p) => p.correctAnswers >= 20,
  },
  {
    id: 'galaxy_guardian',
    nameKey: 'badgeGalaxyGuardian',
    descriptionKey: 'badgeGalaxyGuardianDescription',
    icon: React.createElement(CosmicDefenderIcon, { className: "w-8 h-8" }),
    game: 'CosmicDefender',
    condition: (p) => p.correctAnswers >= 100,
  },
];