import React, { useState, useEffect, useCallback } from 'react';
import { generateMaze } from '../services/geminiService';
import type { MazeData, Badge, Difficulty } from '../types';
import { DifficultySelector } from '../components/DifficultySelector';
import { MazeSkeleton } from '../components/skeletons/MazeSkeleton';
import { useProfiles } from '../hooks/useProfiles';
import { GameCompletionScreen } from '../components/GameCompletionScreen';
import { useLanguage } from '../language/LanguageContext';
import { useSounds } from '../hooks/useSounds';
import { Avatar } from '../components/Avatar';
import { ChevronLeftIcon } from '../components/icons/ChevronLeftIcon';

interface MazeRunnerProps {
  onGameEnd: () => void;
  color: string;
}

const GameComponent: React.FC<MazeRunnerProps & { difficulty: Difficulty }> = ({ difficulty, onGameEnd, color }) => {
  const [maze, setMaze] = useState<MazeData | null>(null);
  const [playerPos, setPlayerPos] = useState<{ x: number; y: number } | null>(null);
  const [sparksLeft, setSparksLeft] = useState(0);
  const [moves, setMoves] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFinished, setIsFinished] = useState(false);
  
  const { updateGameProgress, activeProfile } = useProfiles();
  const { t } = useLanguage();
  const { playSound } = useSounds();
  const [newBadges, setNewBadges] = useState<Badge[]>([]);

  const fetchAndProcessMaze = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const generatedMaze = await generateMaze(difficulty);
      let startPos = null;
      let sparkCount = 0;
      const processedMaze = generatedMaze.map((row, y) => 
        row.map((cell, x) => {
          if (cell === 'P') {
            startPos = { x, y };
            return ' '; // Replace 'P' with a path
          }
          if (cell === 'S') {
            sparkCount++;
          }
          return cell;
        })
      );
      
      if (!startPos) throw new Error("Maze generation failed: No player start position found.");

      setMaze(processedMaze);
      setPlayerPos(startPos);
      setSparksLeft(sparkCount);
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [difficulty]);

  useEffect(() => {
    playSound('start');
    fetchAndProcessMaze();
  }, [fetchAndProcessMaze, playSound]);

  const handleFinishGame = useCallback(() => {
    // Score is higher for fewer moves. Max points: sparks * 10.
    const score = Math.max(0, sparksLeft * 10 - moves); 
    // For badge purposes, correctAnswers will store total sparks collected.
    const newlyEarned = updateGameProgress('MazeRunner', score, sparksLeft);
    setNewBadges(newlyEarned);
    setIsFinished(true);
  }, [moves, difficulty, updateGameProgress, sparksLeft]);
  
  const handleMove = useCallback((dx: number, dy: number) => {
    if (!playerPos || !maze || isFinished) return;

    const newX = playerPos.x + dx;
    const newY = playerPos.y + dy;

    if (maze[newY]?.[newX] && maze[newY][newX] !== 'W') {
      const newPlayerPos = { x: newX, y: newY };
      setPlayerPos(newPlayerPos);
      setMoves(prev => prev + 1);
      playSound('click');

      if (maze[newY][newX] === 'S') {
        const newMaze = maze.map(row => [...row]);
        newMaze[newY][newX] = ' ';
        setMaze(newMaze);
        const newSparksLeft = sparksLeft - 1;
        setSparksLeft(newSparksLeft);
        playSound('correct');
        if (newSparksLeft === 0) {
           setTimeout(handleFinishGame, 500);
        }
      }
    }
  }, [playerPos, maze, isFinished, sparksLeft, handleFinishGame, playSound]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      switch (e.key) {
        case 'ArrowUp': handleMove(0, -1); break;
        case 'ArrowDown': handleMove(0, 1); break;
        case 'ArrowLeft': handleMove(-1, 0); break;
        case 'ArrowRight': handleMove(1, 0); break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleMove]);

  const resetGame = () => {
    setMaze(null);
    setPlayerPos(null);
    setSparksLeft(0);
    setMoves(0);
    setIsLoading(true);
    setError(null);
    setIsFinished(false);
    setNewBadges([]);
    playSound('start');
    fetchAndProcessMaze();
  }

  if (isLoading) {
    return <MazeSkeleton color={color} />;
  }

  if (error) {
    return <div className="text-center text-red-500 p-8 bg-white rounded-lg shadow-md">{error}</div>;
  }
  
  if (isFinished) {
    return (
      <GameCompletionScreen
        score={sparksLeft} // Show sparks collected
        totalQuestions={sparksLeft} // Total sparks
        pointsEarned={(sparksLeft * 10 - moves) > 0 ? (sparksLeft * 10 - moves) : 0}
        newBadges={newBadges}
        onPlayAgain={resetGame}
        onBackToMenu={onGameEnd}
        color={color}
      />
    );
  }

  if (!maze || !playerPos || !activeProfile) {
    return null;
  }
  
  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col items-center p-4">
        <div className="w-full flex justify-between items-center bg-white/70 backdrop-blur-sm p-3 rounded-xl shadow-md mb-4">
            <div className="font-bold text-lg">{t('moves')}: <span style={{color}}>{moves}</span></div>
            <div className="font-bold text-lg">{t('sparksLeft')}: <span style={{color}}>{sparksLeft}</span></div>
        </div>

        <div className="relative bg-gray-800 p-2 rounded-lg shadow-2xl" style={{aspectRatio: `${maze[0].length} / ${maze.length}`}}>
            <div className="grid" style={{
                gridTemplateColumns: `repeat(${maze[0].length}, 1fr)`,
                gridTemplateRows: `repeat(${maze.length}, 1fr)`,
            }}>
                {maze.map((row, y) => row.map((cell, x) => (
                    <div key={`${y}-${x}`} className="relative" style={{ aspectRatio: '1 / 1' }}>
                        <div className={`w-full h-full ${cell === 'W' ? 'bg-gray-600' : 'bg-gray-800'}`} />
                        {cell === 'S' && <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-1/2 h-1/2 rounded-full bg-yellow-400 animate-pulse"></div>
                        </div>}
                        {playerPos.x === x && playerPos.y === y && (
                            <div className="absolute inset-0 flex items-center justify-center transition-all duration-200">
                                <div className="w-full h-full p-1"><Avatar avatarId={activeProfile.avatarId} /></div>
                            </div>
                        )}
                    </div>
                )))}
            </div>
        </div>
        
        <div className="mt-6 grid grid-cols-3 grid-rows-3 gap-2 w-48 h-48">
            <div className="col-start-2 row-start-1 flex justify-center items-center">
                <button onClick={() => handleMove(0, -1)} className="w-14 h-14 bg-white/80 rounded-lg shadow-md flex justify-center items-center text-gray-700 active:bg-gray-200"><ChevronLeftIcon className="w-8 h-8 -rotate-90 rtl-flip" /></button>
            </div>
            <div className="col-start-1 row-start-2 flex justify-center items-center">
                <button onClick={() => handleMove(-1, 0)} className="w-14 h-14 bg-white/80 rounded-lg shadow-md flex justify-center items-center text-gray-700 active:bg-gray-200"><ChevronLeftIcon className="w-8 h-8 rtl-flip" /></button>
            </div>
            <div className="col-start-3 row-start-2 flex justify-center items-center">
                 <button onClick={() => handleMove(1, 0)} className="w-14 h-14 bg-white/80 rounded-lg shadow-md flex justify-center items-center text-gray-700 active:bg-gray-200"><ChevronLeftIcon className="w-8 h-8 rotate-180 rtl-flip" /></button>
            </div>
            <div className="col-start-2 row-start-3 flex justify-center items-center">
                <button onClick={() => handleMove(0, 1)} className="w-14 h-14 bg-white/80 rounded-lg shadow-md flex justify-center items-center text-gray-700 active:bg-gray-200"><ChevronLeftIcon className="w-8 h-8 rotate-90 rtl-flip" /></button>
            </div>
        </div>
    </div>
  );
};

export const MazeRunner: React.FC<MazeRunnerProps> = ({ onGameEnd, color }) => {
    const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
    
    // This game doesn't need a grade selector
    if (difficulty === null) {
        return <DifficultySelector onSelectDifficulty={(d) => setDifficulty(d)} color={color} />;
    }

    return <GameComponent 
        difficulty={difficulty}
        onGameEnd={onGameEnd}
        color={color}
        key={`${difficulty}`}
    />
}