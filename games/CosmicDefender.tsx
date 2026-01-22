import React, { useState, useEffect, useCallback, useRef } from 'react';
import type { Badge, Difficulty } from '../types';
import { DifficultySelector } from '../components/DifficultySelector';
import { useProfiles } from '../hooks/useProfiles';
import { useLanguage } from '../language/LanguageContext';
import { useSounds } from '../hooks/useSounds';
import { Avatar } from '../components/Avatar';
import { ChevronLeftIcon } from '../components/icons/ChevronLeftIcon';
import { StarIcon } from '../components/icons/StarIcon';

interface CosmicDefenderProps {
  onGameEnd: () => void;
  color: string;
}

const GAME_WIDTH = 320;
const GAME_HEIGHT = 400;
const PLAYER_WIDTH = 30;
const PLAYER_HEIGHT = 20;
const ALIEN_WIDTH = 24;
const ALIEN_HEIGHT = 18;
const BULLET_WIDTH = 4;
const BULLET_HEIGHT = 10;

const Alien: React.FC<{ x: number, y: number, color: string }> = React.memo(({ x, y, color }) => (
    <div style={{
        position: 'absolute',
        left: x,
        top: y,
        width: ALIEN_WIDTH,
        height: ALIEN_HEIGHT,
        backgroundColor: color,
        clipPath: 'polygon(50% 0%, 20% 40%, 80% 40%, 30% 100%, 70% 100%)'
    }} />
));

const GameComponent: React.FC<CosmicDefenderProps & { difficulty: Difficulty }> = ({ difficulty, onGameEnd, color }) => {
    const { activeProfile, updateGameProgress } = useProfiles();
    const { t } = useLanguage();
    const { playSound } = useSounds();
    const gameLoopRef = useRef<number | null>(null);

    const [gameState, setGameState] = useState<'playing' | 'gameOver' | 'paused'>('playing');
    const [playerPos, setPlayerPos] = useState({ x: GAME_WIDTH / 2 - PLAYER_WIDTH / 2 });
    const [aliens, setAliens] = useState<{ x: number, y: number, alive: boolean }[]>([]);
    const [playerBullets, setPlayerBullets] = useState<{ x: number, y: number }[]>([]);
    const [alienBullets, setAlienBullets] = useState<{ x: number, y: number }[]>([]);
    const [alienDirection, setAlienDirection] = useState(1);
    const [score, setScore] = useState(0);
    const [lives, setLives] = useState(3);
    const [keys, setKeys] = useState<Record<string, boolean>>({});
    const [newBadges, setNewBadges] = useState<Badge[]>([]);

    const gameSpeed = difficulty === 'easy' ? 40 : difficulty === 'medium' ? 60 : 80; // Updates per second
    const alienSpeed = difficulty === 'easy' ? 0.5 : difficulty === 'medium' ? 0.75 : 1;
    const alienFireChance = difficulty === 'easy' ? 0.005 : difficulty === 'medium' ? 0.01 : 0.02;

    const setupGame = useCallback(() => {
        setGameState('playing');
        setScore(0);
        setLives(3);
        setPlayerPos({ x: GAME_WIDTH / 2 - PLAYER_WIDTH / 2 });
        setPlayerBullets([]);
        setAlienBullets([]);
        setNewBadges([]);
        const initialAliens = [];
        for (let row = 0; row < 4; row++) {
            for (let col = 0; col < 8; col++) {
                initialAliens.push({
                    x: 20 + col * (ALIEN_WIDTH + 10),
                    y: 30 + row * (ALIEN_HEIGHT + 10),
                    alive: true,
                });
            }
        }
        setAliens(initialAliens);
        playSound('start');
    }, [playSound]);

    useEffect(() => {
        setupGame();
    }, [setupGame]);

    const handleGameOver = useCallback(() => {
        setGameState('gameOver');
        playSound('complete');
        const totalAliens = 4 * 8;
        const newlyEarned = updateGameProgress('CosmicDefender', score / 10, totalAliens);
        setNewBadges(newlyEarned);
    }, [score, updateGameProgress, playSound]);

    const gameTick = useCallback(() => {
        if (gameState !== 'playing') return;

        // Player Movement
        setPlayerPos(prev => {
            let newX = prev.x;
            if (keys['ArrowLeft']) newX -= 4;
            if (keys['ArrowRight']) newX += 4;
            return { x: Math.max(0, Math.min(GAME_WIDTH - PLAYER_WIDTH, newX)) };
        });

        // Update Bullets
        setPlayerBullets(prev => prev.map(b => ({ ...b, y: b.y - 6 })).filter(b => b.y > 0));
        setAlienBullets(prev => prev.map(b => ({ ...b, y: b.y + 4 })).filter(b => b.y < GAME_HEIGHT));

        // Update Aliens
        let wallHit = false;
        let newAliens = aliens.map(a => ({ ...a, x: a.x + alienSpeed * alienDirection }));
        
        newAliens.forEach(a => {
            if (a.alive && (a.x <= 0 || a.x >= GAME_WIDTH - ALIEN_WIDTH)) {
                wallHit = true;
            }
        });

        if (wallHit) {
            setAlienDirection(prev => -prev);
            newAliens = newAliens.map(a => ({ ...a, y: a.y + ALIEN_HEIGHT / 2 }));
        }
        
        // Alien Firing
        newAliens.forEach(a => {
            if (a.alive && Math.random() < alienFireChance) {
                setAlienBullets(prev => [...prev, { x: a.x + ALIEN_WIDTH / 2 - BULLET_WIDTH / 2, y: a.y + ALIEN_HEIGHT }]);
            }
        });

        // Collision Detection
        let newPlayerBullets = [...playerBullets];
        newAliens.forEach((alien, i) => {
            if (!alien.alive) return;
            newPlayerBullets = newPlayerBullets.filter(bullet => {
                if (bullet.x < alien.x + ALIEN_WIDTH && bullet.x + BULLET_WIDTH > alien.x &&
                    bullet.y < alien.y + ALIEN_HEIGHT && bullet.y + BULLET_HEIGHT > alien.y) {
                    newAliens[i].alive = false;
                    setScore(s => s + 10);
                    playSound('correct');
                    return false;
                }
                return true;
            });
        });
        setPlayerBullets(newPlayerBullets);
        
        setAlienBullets(prev => prev.filter(bullet => {
            if (bullet.x < playerPos.x + PLAYER_WIDTH && bullet.x + BULLET_WIDTH > playerPos.x &&
                bullet.y < GAME_HEIGHT && bullet.y + BULLET_HEIGHT > GAME_HEIGHT - PLAYER_HEIGHT) {
                setLives(l => l - 1);
                playSound('incorrect');
                return false;
            }
            return true;
        }));

        setAliens(newAliens);

        // Check End Conditions
        if (lives - 1 <= 0) {
            handleGameOver();
        }
        if (newAliens.every(a => !a.alive)) {
            handleGameOver(); // Win condition
        }
        newAliens.forEach(a => {
            if (a.alive && a.y >= GAME_HEIGHT - PLAYER_HEIGHT) {
                handleGameOver();
            }
        });

    }, [gameState, keys, aliens, playerBullets, alienBullets, playerPos.x, alienDirection, alienSpeed, alienFireChance, lives, handleGameOver, playSound]);

    useEffect(() => {
        gameLoopRef.current = window.setInterval(gameTick, 1000 / gameSpeed);
        return () => {
            if (gameLoopRef.current) {
                clearInterval(gameLoopRef.current);
            }
        };
    }, [gameTick, gameSpeed]);

    const handleKeyDown = useCallback((e: KeyboardEvent) => setKeys(prev => ({ ...prev, [e.key]: true })), []);
    const handleKeyUp = useCallback((e: KeyboardEvent) => setKeys(prev => ({ ...prev, [e.key]: false })), []);
    const handleShoot = useCallback(() => {
        if(gameState === 'playing') {
             setPlayerBullets(prev => [...prev, { x: playerPos.x + PLAYER_WIDTH / 2 - BULLET_WIDTH / 2, y: GAME_HEIGHT - PLAYER_HEIGHT }]);
             playSound('click');
        }
    }, [playerPos.x, playSound, gameState]);

    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
        const handleSpace = (e: KeyboardEvent) => { if (e.key === ' ') handleShoot(); };
        window.addEventListener('keydown', handleSpace);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
            window.removeEventListener('keydown', handleSpace);
        };
    }, [handleKeyDown, handleKeyUp, handleShoot]);
    
    if (!activeProfile) return null;
    
    return (
    <div className="w-full max-w-sm mx-auto flex flex-col items-center p-4">
        <div className="w-full flex justify-between items-center bg-white/70 backdrop-blur-sm p-3 rounded-xl shadow-md mb-4">
            <div className="font-bold text-lg">{t('score')}: <span style={{color}}>{score}</span></div>
            <div className="font-bold text-lg flex items-center">{t('lives')}: 
                <span style={{color}} className="flex ml-2">
                    {Array.from({ length: lives }).map((_, i) => <StarIcon key={i} className="w-5 h-5 text-yellow-400" />)}
                </span>
            </div>
        </div>
        
        <div className="relative overflow-hidden bg-gray-900 rounded-lg shadow-2xl" style={{ width: GAME_WIDTH, height: GAME_HEIGHT }}>
            {gameState === 'gameOver' && (
                 <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center z-10 text-white animate-fade-in-up">
                    <h2 className="text-4xl font-extrabold">{t('gameOver')}</h2>
                    <p className="text-xl mt-2">{t('score')}: {score}</p>
                     {newBadges.length > 0 && (
                        <div className="mt-4">
                            <p className="font-bold">{t('badgeUnlocked')}</p>
                             {newBadges.map(b => <p key={b.id}>{t(b.nameKey as any)}</p>)}
                        </div>
                    )}
                    <div className="flex gap-4 mt-8">
                         <button onClick={setupGame} className="px-6 py-2 bg-white text-gray-800 font-semibold rounded-lg">{t('playAgain')}</button>
                         <button onClick={onGameEnd} className="px-6 py-2 font-semibold rounded-lg" style={{backgroundColor: color}}>{t('backToMenu')}</button>
                    </div>
                 </div>
            )}
            <div style={{ position: 'absolute', left: playerPos.x, top: GAME_HEIGHT - PLAYER_HEIGHT, width: PLAYER_WIDTH, height: PLAYER_HEIGHT }}>
                 <Avatar avatarId={activeProfile.avatarId} />
            </div>
            {playerBullets.map((b, i) => <div key={`p-bullet-${i}`} style={{ position: 'absolute', left: b.x, top: b.y, width: BULLET_WIDTH, height: BULLET_HEIGHT, backgroundColor: '#34d399' }} />)}
            {alienBullets.map((b, i) => <div key={`a-bullet-${i}`} style={{ position: 'absolute', left: b.x, top: b.y, width: BULLET_WIDTH, height: BULLET_HEIGHT, backgroundColor: '#f87171' }} />)}
            {aliens.map((a, i) => a.alive && <Alien key={i} x={a.x} y={a.y} color={color} />)}
        </div>

         <div className="mt-6 flex justify-between w-full max-w-xs">
            <button onMouseDown={() => setKeys(k=>({...k, ArrowLeft: true}))} onMouseUp={() => setKeys(k=>({...k, ArrowLeft: false}))} onTouchStart={() => setKeys(k=>({...k, ArrowLeft: true}))} onTouchEnd={() => setKeys(k=>({...k, ArrowLeft: false}))} className="w-16 h-16 bg-white/80 rounded-lg shadow-md flex justify-center items-center text-gray-700 active:bg-gray-200"><ChevronLeftIcon className="w-10 h-10 rtl-flip" /></button>
            <button onClick={handleShoot} className="w-20 h-16 bg-red-400/80 rounded-lg shadow-md flex justify-center items-center text-white font-bold text-lg active:bg-red-500">FIRE</button>
            <button onMouseDown={() => setKeys(k=>({...k, ArrowRight: true}))} onMouseUp={() => setKeys(k=>({...k, ArrowRight: false}))} onTouchStart={() => setKeys(k=>({...k, ArrowRight: true}))} onTouchEnd={() => setKeys(k=>({...k, ArrowRight: false}))} className="w-16 h-16 bg-white/80 rounded-lg shadow-md flex justify-center items-center text-gray-700 active:bg-gray-200"><ChevronLeftIcon className="w-10 h-10 rotate-180 rtl-flip" /></button>
        </div>
    </div>
    );
};

export const CosmicDefender: React.FC<CosmicDefenderProps> = ({ onGameEnd, color }) => {
    const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
    if (difficulty === null) {
        return <DifficultySelector onSelectDifficulty={setDifficulty} color={color} />;
    }
    return <GameComponent difficulty={difficulty} onGameEnd={onGameEnd} color={color} />;
}