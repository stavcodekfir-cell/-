import React, { useState, useEffect, useCallback, useRef } from 'react';
import type { Badge, Difficulty } from '../types';
import { DifficultySelector } from '../components/DifficultySelector';
import { useProfiles } from '../hooks/useProfiles';
import { useLanguage } from '../language/LanguageContext';
import { useSounds } from '../hooks/useSounds';
import { ChevronLeftIcon } from '../components/icons/ChevronLeftIcon';
import { GameCompletionScreen } from '../components/GameCompletionScreen';

interface PixelPythonProps {
  onGameEnd: () => void;
  color: string;
}

const BOARD_SIZE = 20;

const GameComponent: React.FC<PixelPythonProps & { difficulty: Difficulty }> = ({ difficulty, onGameEnd, color }) => {
    const { updateGameProgress } = useProfiles();
    const { t } = useLanguage();
    const { playSound } = useSounds();
    const gameLoopRef = useRef<number | null>(null);

    const [snake, setSnake] = useState([{ x: 10, y: 10 }]);
    const [food, setFood] = useState({ x: 15, y: 15 });
    const [direction, setDirection] = useState({ x: 0, y: -1 }); // Start going up
    const [speed, setSpeed] = useState(200);
    const [score, setScore] = useState(0);
    const [gameState, setGameState] = useState<'playing' | 'gameOver'>('playing');
    const [newBadges, setNewBadges] = useState<Badge[]>([]);

    useEffect(() => {
        const baseSpeed = difficulty === 'easy' ? 200 : difficulty === 'medium' ? 150 : 100;
        setSpeed(baseSpeed);
        playSound('start');
    }, [difficulty, playSound]);

    const generateFood = useCallback((currentSnake: {x:number, y:number}[]) => {
        let newFoodPos;
        do {
            newFoodPos = {
                x: Math.floor(Math.random() * BOARD_SIZE),
                y: Math.floor(Math.random() * BOARD_SIZE),
            };
        } while (currentSnake.some(segment => segment.x === newFoodPos.x && segment.y === newFoodPos.y));
        setFood(newFoodPos);
    }, []);

    const handleGameOver = useCallback(() => {
        if (gameLoopRef.current) clearInterval(gameLoopRef.current);
        setGameState('gameOver');
        playSound('complete');
        const newlyEarned = updateGameProgress('PixelPython', score, score);
        setNewBadges(newlyEarned);
    }, [score, updateGameProgress, playSound]);


    const gameTick = useCallback(() => {
        setSnake(prevSnake => {
            const newSnake = [...prevSnake];
            const head = { ...newSnake[0] };
            head.x += direction.x;
            head.y += direction.y;
            
            // Wall collision
            if (head.x < 0 || head.x >= BOARD_SIZE || head.y < 0 || head.y >= BOARD_SIZE) {
                handleGameOver();
                return prevSnake;
            }

            // Self collision
            for (let i = 1; i < newSnake.length; i++) {
                if (head.x === newSnake[i].x && head.y === newSnake[i].y) {
                    handleGameOver();
                    return prevSnake;
                }
            }
            
            newSnake.unshift(head);

            // Food collision
            if (head.x === food.x && head.y === food.y) {
                setScore(s => s + 1);
                playSound('correct');
                generateFood(newSnake);
            } else {
                newSnake.pop();
            }

            return newSnake;
        });
    }, [direction, food, handleGameOver, playSound, generateFood]);


    useEffect(() => {
        if (gameState === 'playing') {
            gameLoopRef.current = window.setInterval(gameTick, speed);
        }
        return () => {
            if (gameLoopRef.current) clearInterval(gameLoopRef.current);
        };
    }, [gameTick, speed, gameState]);

    const changeDirection = useCallback((newDir: { x: number; y: number }) => {
        setDirection(currentDirection => {
            // Prevent reversing
            if (currentDirection.x + newDir.x !== 0 || currentDirection.y + newDir.y !== 0) {
                return newDir;
            }
            return currentDirection;
        });
    }, []);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            e.preventDefault();
            switch (e.key) {
                case 'ArrowUp': changeDirection({ x: 0, y: -1 }); break;
                case 'ArrowDown': changeDirection({ x: 0, y: 1 }); break;
                case 'ArrowLeft': changeDirection({ x: -1, y: 0 }); break;
                case 'ArrowRight': changeDirection({ x: 1, y: 0 }); break;
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [changeDirection]);
    
    const resetGame = () => {
        setSnake([{ x: 10, y: 10 }]);
        generateFood([{ x: 10, y: 10 }]);
        setDirection({ x: 0, y: -1 });
        setScore(0);
        setNewBadges([]);
        setGameState('playing');
        playSound('start');
    }

    if (gameState === 'gameOver') {
        return (
            <GameCompletionScreen
                score={score}
                totalQuestions={score}
                pointsEarned={score * 10}
                newBadges={newBadges}
                onPlayAgain={resetGame}
                onBackToMenu={onGameEnd}
                color={color}
            />
        );
    }
    
    const tileSize = 20;

    return (
        <div className="w-full max-w-md mx-auto flex flex-col items-center p-4">
            <div className="w-full flex justify-between items-center bg-white/70 backdrop-blur-sm p-3 rounded-xl shadow-md mb-4">
                <div className="font-bold text-lg">{t('score')}: <span style={{color}}>{score}</span></div>
            </div>
            <div className="relative bg-gray-800 rounded-lg shadow-2xl" style={{ width: BOARD_SIZE * tileSize, height: BOARD_SIZE * tileSize, display: 'grid', gridTemplateColumns: `repeat(${BOARD_SIZE}, 1fr)` }}>
                {snake.map((segment, i) => (
                    <div key={i} style={{ gridColumn: segment.x + 1, gridRow: segment.y + 1, backgroundColor: i === 0 ? color : '#a3e635', borderRadius: '20%' }} />
                ))}
                 <div style={{ gridColumn: food.x + 1, gridRow: food.y + 1, backgroundColor: '#facc15', borderRadius: '50%' }} className="animate-pulse" />
            </div>
             <div className="mt-6 grid grid-cols-3 grid-rows-3 gap-2 w-48 h-48">
                <div className="col-start-2 row-start-1 flex justify-center items-center">
                    <button onClick={() => changeDirection({ x: 0, y: -1 })} className="w-14 h-14 bg-white/80 rounded-lg shadow-md flex justify-center items-center text-gray-700 active:bg-gray-200"><ChevronLeftIcon className="w-8 h-8 -rotate-90 rtl-flip" /></button>
                </div>
                <div className="col-start-1 row-start-2 flex justify-center items-center">
                    <button onClick={() => changeDirection({ x: -1, y: 0 })} className="w-14 h-14 bg-white/80 rounded-lg shadow-md flex justify-center items-center text-gray-700 active:bg-gray-200"><ChevronLeftIcon className="w-8 h-8 rtl-flip" /></button>
                </div>
                <div className="col-start-3 row-start-2 flex justify-center items-center">
                    <button onClick={() => changeDirection({ x: 1, y: 0 })} className="w-14 h-14 bg-white/80 rounded-lg shadow-md flex justify-center items-center text-gray-700 active:bg-gray-200"><ChevronLeftIcon className="w-8 h-8 rotate-180 rtl-flip" /></button>
                </div>
                <div className="col-start-2 row-start-3 flex justify-center items-center">
                    <button onClick={() => changeDirection({ x: 0, y: 1 })} className="w-14 h-14 bg-white/80 rounded-lg shadow-md flex justify-center items-center text-gray-700 active:bg-gray-200"><ChevronLeftIcon className="w-8 h-8 rotate-90 rtl-flip" /></button>
                </div>
            </div>
        </div>
    );
};

export const PixelPython: React.FC<PixelPythonProps> = ({ onGameEnd, color }) => {
    const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
    if (difficulty === null) {
        return <DifficultySelector onSelectDifficulty={setDifficulty} color={color} />;
    }
    return <GameComponent difficulty={difficulty} onGameEnd={onGameEnd} color={color} key={difficulty} />;
}