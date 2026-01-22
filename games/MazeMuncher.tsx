import React, { useState, useEffect, useCallback, useRef } from 'react';
import { generateMaze } from '../services/geminiService';
import type { MazeData, Badge, Difficulty, Ghost } from '../types';
import { DifficultySelector } from '../components/DifficultySelector';
import { MazeSkeleton } from '../components/skeletons/MazeSkeleton';
import { useProfiles } from '../hooks/useProfiles';
import { GameCompletionScreen } from '../components/GameCompletionScreen';
import { useLanguage } from '../language/LanguageContext';
import { useSounds } from '../hooks/useSounds';
import { Avatar } from '../components/Avatar';
import { GhostIcon } from '../components/icons/GhostIcon';
import { StarIcon } from '../components/icons/StarIcon';
import { LightningIcon } from '../components/icons/LightningIcon';
import { ShieldIcon } from '../components/icons/ShieldIcon';
import { ChevronLeftIcon } from '../components/icons/ChevronLeftIcon';

interface MazeMuncherProps {
  onGameEnd: () => void;
  color: string;
}

const TILE_SIZE = 20;
const FRIGHTENED_DURATION = 8000; // 8 seconds
const POWERUP_DURATION = 5000; // 5 seconds

interface PowerUpItem {
    x: number;
    y: number;
    type: 'SPEED' | 'SHIELD';
}

// Helper for A* Pathfinding: Heuristic function (Manhattan distance)
const heuristic = (a: {x: number, y: number}, b: {x: number, y: number}) => {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
};

// Helper for A* Pathfinding: A* search algorithm
const aStar = (maze: MazeData, start: {x: number, y: number}, end: {x: number, y: number}): {x: number, y: number}[] => {
  const openSet: {x: number, y: number}[] = [start];
  const cameFrom: Record<string, {x: number, y: number}> = {};
  
  const gScore: Record<string, number> = {};
  gScore[`${start.x},${start.y}`] = 0;

  const fScore: Record<string, number> = {};
  fScore[`${start.x},${start.y}`] = heuristic(start, end);

  while(openSet.length > 0) {
    let current = openSet[0];
    let currentIndex = 0;
    for(let i = 1; i < openSet.length; i++) {
      if(fScore[`${openSet[i].x},${openSet[i].y}`] < fScore[`${current.x},${current.y}`]) {
        current = openSet[i];
        currentIndex = i;
      }
    }

    if(current.x === end.x && current.y === end.y) {
      const path = [];
      let temp: {x: number, y: number} | undefined = current;
      while(temp) {
        path.push(temp);
        temp = cameFrom[`${temp.x},${temp.y}`];
      }
      return path.reverse();
    }

    openSet.splice(currentIndex, 1);
    
    const neighbors = [
      {x: current.x, y: current.y - 1},
      {x: current.x, y: current.y + 1},
      {x: current.x - 1, y: current.y},
      {x: current.x + 1, y: current.y},
    ];

    for(const neighbor of neighbors) {
      if(neighbor.y < 0 || neighbor.y >= maze.length || neighbor.x < 0 || neighbor.x >= maze[0].length || maze[neighbor.y][neighbor.x] === 'W') {
        continue;
      }
      
      const tentativeGScore = gScore[`${current.x},${current.y}`] + 1;
      const neighborKey = `${neighbor.x},${neighbor.y}`;
      
      if(!gScore.hasOwnProperty(neighborKey) || tentativeGScore < gScore[neighborKey]) {
        cameFrom[neighborKey] = current;
        gScore[neighborKey] = tentativeGScore;
        fScore[neighborKey] = gScore[neighborKey] + heuristic(neighbor, end);
        if(!openSet.some(node => node.x === neighbor.x && node.y === neighbor.y)) {
          openSet.push(neighbor);
        }
      }
    }
  }

  // No path found
  return [];
};


const GameComponent: React.FC<MazeMuncherProps & { difficulty: Difficulty }> = ({ difficulty, onGameEnd, color }) => {
    const { updateGameProgress, activeProfile } = useProfiles();
    const { t } = useLanguage();
    const { playSound } = useSounds();
    const gameLoopRef = useRef<number | null>(null);
    const gameBoardRef = useRef<HTMLDivElement>(null);

    const [maze, setMaze] = useState<MazeData | null>(null);
    const [dots, setDots] = useState<boolean[][]>([]);
    const [powerPellets, setPowerPellets] = useState<{x: number, y: number}[]>([]);
    const [powerUps, setPowerUps] = useState<PowerUpItem[]>([]);
    const [playerPos, setPlayerPos] = useState({ x: 1, y: 1 });
    const [playerStartPos, setPlayerStartPos] = useState({ x: 1, y: 1 });
    const [ghosts, setGhosts] = useState<Ghost[]>([]);
    const [score, setScore] = useState(0);
    const [lives, setLives] = useState(3);
    const [dotsLeft, setDotsLeft] = useState(0);
    const [ghostsEaten, setGhostsEaten] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [gameState, setGameState] = useState<'loading' | 'playing' | 'gameOver' | 'levelComplete'>('loading');
    const [newBadges, setNewBadges] = useState<Badge[]>([]);
    const [keys, setKeys] = useState<Record<string, boolean>>({});
    const frightenedTimerRef = useRef<number>(0);
    
    // Power-Up Effects State
    const [activeEffects, setActiveEffects] = useState<{speedUntil: number, shieldUntil: number}>({ speedUntil: 0, shieldUntil: 0 });
    const [tickRate, setTickRate] = useState(600);

    // Base speed derived from difficulty - much slower now
    const baseSpeed = difficulty === 'easy' ? 800 : difficulty === 'medium' ? 700 : 600;

    const setupGame = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const generatedMaze = await generateMaze(difficulty);
            
            let pStart = { x: 1, y: 1 };
            let openSpaces = [];
            for(let y = 0; y < generatedMaze.length; y++) {
                for(let x = 0; x < generatedMaze[y].length; x++) {
                    if (generatedMaze[y][x] === 'P') {
                        pStart = { x, y };
                        generatedMaze[y][x] = ' ';
                    }
                    if (generatedMaze[y][x] === ' ') {
                        openSpaces.push({x, y});
                    }
                }
            }

            const newDots: boolean[][] = generatedMaze.map(row => row.map(cell => cell === ' '));
            let newDotsCount = openSpaces.length;

            // Place Power Pellets
            const corners = [
                {y: 1, x: 1}, {y: 1, x: generatedMaze[0].length-2},
                {y: generatedMaze.length-2, x: 1}, {y: generatedMaze.length-2, x: generatedMaze[0].length-2}
            ].filter(p => generatedMaze[p.y][p.x] === ' ');
            setPowerPellets(corners);
            corners.forEach(p => {
                if(newDots[p.y][p.x]) {
                    newDots[p.y][p.x] = false;
                    newDotsCount--;
                }
            });

            // Place PowerUps (randomly in open spaces, avoiding player start and pellets)
            const potentialPowerUpSpots = openSpaces.filter(p => 
                !(p.x === pStart.x && p.y === pStart.y) && 
                !corners.some(c => c.x === p.x && c.y === p.y)
            );
            
            // Shuffle
            for (let i = potentialPowerUpSpots.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [potentialPowerUpSpots[i], potentialPowerUpSpots[j]] = [potentialPowerUpSpots[j], potentialPowerUpSpots[i]];
            }

            const newPowerUps: PowerUpItem[] = [];
            if (potentialPowerUpSpots.length > 0) newPowerUps.push({ ...potentialPowerUpSpots[0], type: 'SPEED' });
            if (potentialPowerUpSpots.length > 1) newPowerUps.push({ ...potentialPowerUpSpots[1], type: 'SHIELD' });

            setPowerUps(newPowerUps);
            setMaze(generatedMaze);
            setPlayerPos(pStart);
            setPlayerStartPos(pStart);
            setDots(newDots);
            setDotsLeft(newDotsCount);
            
            const ghostStartPos = {x: Math.floor(generatedMaze[0].length / 2), y: Math.floor(generatedMaze.length / 2)};
            setGhosts([
                { id: 1, x: ghostStartPos.x, y: ghostStartPos.y, startX: ghostStartPos.x, startY: ghostStartPos.y, color: '#ef4444', mode: 'CHASE', dir: { x: 0, y: -1 } },
                { id: 2, x: ghostStartPos.x, y: ghostStartPos.y, startX: ghostStartPos.x, startY: ghostStartPos.y, color: '#f9a8d4', mode: 'CHASE', dir: { x: 1, y: 0 } },
                { id: 3, x: ghostStartPos.x, y: ghostStartPos.y, startX: ghostStartPos.x, startY: ghostStartPos.y, color: '#60a5fa', mode: 'CHASE', dir: { x: -1, y: 0 } },
                { id: 4, x: ghostStartPos.x, y: ghostStartPos.y, startX: ghostStartPos.x, startY: ghostStartPos.y, color: '#f59e0b', mode: 'CHASE', dir: { x: 0, y: 1 } },
            ]);

            setScore(0);
            setLives(3);
            setGhostsEaten(0);
            setActiveEffects({ speedUntil: 0, shieldUntil: 0 });
            setTickRate(baseSpeed);
            setNewBadges([]);
            setGameState('playing');

        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred.');
        } finally {
            setIsLoading(false);
        }
    }, [difficulty, baseSpeed]);

    useEffect(() => {
        playSound('start');
        setupGame();
    }, [setupGame, playSound]);

    const handleGameOver = (isWin: boolean) => {
        if (gameState !== 'playing') return;
        setGameState(isWin ? 'levelComplete' : 'gameOver');
        playSound('complete');
        const dotsEaten = (dots.flat().filter(d => d).length) - dotsLeft;
        const newlyEarned = updateGameProgress('MazeMuncher', score, dotsEaten, { ghostsEaten });
        setNewBadges(newlyEarned);
    };

    const moveGhosts = useCallback(() => {
        setGhosts(prevGhosts => prevGhosts.map(ghost => {
            if (!maze || gameState !== 'playing') return ghost;
    
            if (ghost.mode === 'EATEN') {
                const target = { x: ghost.startX, y: ghost.startY };
                if (ghost.x === target.x && ghost.y === target.y) {
                    return { ...ghost, mode: 'CHASE' };
                }
                // Pathfind back to base
                const path = aStar(maze, { x: ghost.x, y: ghost.y }, target);
                if (path && path.length > 1) {
                    const nextStep = path[1];
                    return { ...ghost, x: nextStep.x, y: nextStep.y, dir: { x: nextStep.x - ghost.x, y: nextStep.y - ghost.y } };
                }
            } else { // 'CHASE' and 'FRIGHTENED' modes use local evasion to run away
                let possibleMoves = [
                    { x: 0, y: -1 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 1, y: 0 }
                ]
                .map(move => ({
                    x: ghost.x + move.x,
                    y: ghost.y + move.y,
                    dir: move,
                }))
                .filter(pos => maze[pos.y]?.[pos.x] !== 'W');
                
                // Prevent 180 turns if other moves exist
                if (possibleMoves.length > 1 && (ghost.dir.x !== 0 || ghost.dir.y !== 0)) {
                    possibleMoves = possibleMoves.filter(pm => !(pm.dir.x === -ghost.dir.x && pm.dir.y === -ghost.dir.y));
                }
    
                if (possibleMoves.length > 0) {
                    // Find the move that takes it furthest from the player (FLEE)
                    possibleMoves.sort((a, b) => heuristic(b, playerPos) - heuristic(a, playerPos));
                    const bestMove = possibleMoves[0];
                    return { ...ghost, x: bestMove.x, y: bestMove.y, dir: bestMove.dir };
                }
            }
            
            return ghost; // No move possible
        }));
    }, [maze, playerPos, gameState]);


    const gameTick = useCallback(() => {
        if (gameState !== 'playing') return;

        const now = Date.now();

        // Handle Speed Boost Expiry
        if (now > activeEffects.speedUntil && tickRate !== baseSpeed) {
            setTickRate(baseSpeed);
        }

        // Player Movement
        let dx = 0, dy = 0;
        if(keys['ArrowUp'] || keys['w'] || keys['W']) dy = -1;
        if(keys['ArrowDown'] || keys['s'] || keys['S']) dy = 1;
        if(keys['ArrowLeft'] || keys['a'] || keys['A']) dx = -1;
        if(keys['ArrowRight'] || keys['d'] || keys['D']) dx = 1;
        
        if ((dx !== 0 || dy !== 0) && maze && maze[playerPos.y + dy]?.[playerPos.x + dx] !== 'W') {
            const newPos = { x: playerPos.x + dx, y: playerPos.y + dy };
            setPlayerPos(newPos);

            // Dot collision
            if (dots[newPos.y][newPos.x]) {
                const newDots = dots.map(r => [...r]);
                newDots[newPos.y][newPos.x] = false;
                setDots(newDots);
                setScore(s => s + 10);
                setDotsLeft(d => d - 1);
                playSound('click');
            }

            // Power Pellet collision
            const pelletIndex = powerPellets.findIndex(p => p.x === newPos.x && p.y === newPos.y);
            if(pelletIndex > -1) {
                const newPellets = [...powerPellets];
                newPellets.splice(pelletIndex, 1);
                setPowerPellets(newPellets);
                setScore(s => s + 50);
                playSound('badge');
                
                // Frighten ghosts
                setGhosts(g => g.map(ghost => ({ ...ghost, mode: 'FRIGHTENED' })));
                frightenedTimerRef.current = Date.now() + FRIGHTENED_DURATION;
            }

            // PowerUp Collision
            const pUpIndex = powerUps.findIndex(p => p.x === newPos.x && p.y === newPos.y);
            if (pUpIndex > -1) {
                const pUp = powerUps[pUpIndex];
                const newPowerUpsList = [...powerUps];
                newPowerUpsList.splice(pUpIndex, 1);
                setPowerUps(newPowerUpsList);
                playSound('badge'); // Reuse badge sound for special item
                
                if (pUp.type === 'SPEED') {
                    setActiveEffects(prev => ({ ...prev, speedUntil: Date.now() + POWERUP_DURATION }));
                    setTickRate(baseSpeed / 2); // Double speed
                } else if (pUp.type === 'SHIELD') {
                    setActiveEffects(prev => ({ ...prev, shieldUntil: Date.now() + POWERUP_DURATION }));
                }
            }
        }
        
        // Move Ghosts
        moveGhosts();
        
        // Ghost Collision
        ghosts.forEach(ghost => {
            if (ghost.x === playerPos.x && ghost.y === playerPos.y) {
                if (ghost.mode === 'FRIGHTENED') {
                    setScore(s => s + 200);
                    setGhostsEaten(ge => ge + 1);
                    setGhosts(gs => gs.map(g => g.id === ghost.id ? { ...g, mode: 'EATEN' } : g));
                    playSound('correct');
                } else if (ghost.mode === 'CHASE') {
                    // Check Shield
                    if (Date.now() < activeEffects.shieldUntil) {
                        // Invincible!
                        // Optional: Push ghost back or stun? For now, just ignore damage.
                    } else {
                        playSound('incorrect');
                        setLives(l => l - 1);
                        if (lives - 1 <= 0) {
                            handleGameOver(false);
                        } else {
                            setPlayerPos(playerStartPos);
                        }
                    }
                }
            }
        });
        
        // Frightened mode timer
        if (frightenedTimerRef.current > 0 && Date.now() > frightenedTimerRef.current) {
            frightenedTimerRef.current = 0;
            setGhosts(g => g.map(ghost => ghost.mode === 'EATEN' ? ghost : { ...ghost, mode: 'CHASE' }));
        }

        if(dotsLeft-1 <= 0 && powerPellets.length === 0){
             handleGameOver(true);
        }

    }, [gameState, keys, maze, playerPos, dots, powerPellets, powerUps, ghosts, lives, playerStartPos, dotsLeft, moveGhosts, playSound, tickRate, baseSpeed, activeEffects]);

    useEffect(() => {
        if(gameState === 'playing') {
            gameLoopRef.current = window.setInterval(gameTick, tickRate);
        }
        return () => {
            if (gameLoopRef.current) {
                clearInterval(gameLoopRef.current);
            }
        };
    }, [gameTick, tickRate, gameState]);
    
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => setKeys(prev => ({ ...prev, [e.key]: true }));
        const handleKeyUp = (e: KeyboardEvent) => setKeys(prev => ({ ...prev, [e.key]: false }));
        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, []);

    const handleKeyStart = (key: string) => {
        setKeys(prev => ({ ...prev, [key]: true }));
    };

    const handleKeyEnd = (key: string) => {
        setKeys(prev => ({ ...prev, [key]: false }));
    };

    if (isLoading) return <MazeSkeleton color={color} />;
    if (error) return <div className="text-center text-red-500 p-8 bg-white rounded-lg shadow-md">{error}</div>;
    
    if (gameState === 'gameOver' || gameState === 'levelComplete') {
        return (
          <GameCompletionScreen
            score={score}
            totalQuestions={dots.flat().length}
            pointsEarned={score}
            newBadges={newBadges}
            onPlayAgain={setupGame}
            onBackToMenu={onGameEnd}
            color={color}
          />
        );
    }
    
    if (!maze || !activeProfile) return null;
    const width = maze[0].length * TILE_SIZE;
    const height = maze.length * TILE_SIZE;

    const isShieldActive = Date.now() < activeEffects.shieldUntil;
    const isSpeedActive = Date.now() < activeEffects.speedUntil;

    return (
        <div className="w-full max-w-4xl mx-auto flex flex-col items-center p-4">
            <div className="w-full flex justify-between items-center bg-white/70 backdrop-blur-sm p-3 rounded-xl shadow-md mb-4">
                <div className="font-bold text-lg">{t('score')}: <span style={{color}}>{score}</span></div>
                <div className="flex gap-4 items-center">
                    {isSpeedActive && <div className="flex items-center text-yellow-600 font-bold animate-pulse"><LightningIcon className="w-5 h-5 mr-1"/> Speed!</div>}
                    {isShieldActive && <div className="flex items-center text-blue-600 font-bold animate-pulse"><ShieldIcon className="w-5 h-5 mr-1"/> Shield!</div>}
                    <div className="font-bold text-lg flex items-center">{t('lives')}: 
                        <span className="flex ml-2">
                            {Array.from({ length: lives }).map((_, i) => <StarIcon key={i} className="w-5 h-5 text-yellow-400" />)}
                        </span>
                    </div>
                </div>
            </div>

            <div ref={gameBoardRef} className="relative bg-gray-900 p-2 rounded-lg shadow-2xl" style={{ width, height }} dir="ltr">
                {maze.map((row, y) => (
                    <div key={y} className="flex">
                        {row.map((cell, x) => (
                            <div key={x} className="relative" style={{ width: TILE_SIZE, height: TILE_SIZE, backgroundColor: cell === 'W' ? '#374151' : 'transparent'}}>
                                {dots[y]?.[x] && <div className="absolute inset-0 flex items-center justify-center"><div className="w-1 h-1 bg-yellow-200 rounded-full"></div></div>}
                                {powerPellets.some(p => p.x === x && p.y === y) && <div className="absolute inset-0 flex items-center justify-center"><div className="w-3 h-3 bg-yellow-400 rounded-full animate-pulse"></div></div>}
                                {powerUps.find(p => p.x === x && p.y === y)?.type === 'SPEED' && <div className="absolute inset-0 flex items-center justify-center text-yellow-400"><LightningIcon className="w-4 h-4"/></div>}
                                {powerUps.find(p => p.x === x && p.y === y)?.type === 'SHIELD' && <div className="absolute inset-0 flex items-center justify-center text-blue-400"><ShieldIcon className="w-4 h-4"/></div>}
                            </div>
                        ))}
                    </div>
                ))}
                
                {/* Player Avatar with Effects */}
                <div style={{ position: 'absolute', top: playerPos.y * TILE_SIZE, left: playerPos.x * TILE_SIZE, width: TILE_SIZE, height: TILE_SIZE, transition: `all ${tickRate * 0.9}ms linear` }}>
                    <div className={`w-full h-full p-0.5 rounded-full relative ${isShieldActive ? 'ring-2 ring-blue-400 shadow-[0_0_10px_rgba(96,165,250,0.8)]' : ''} ${isSpeedActive ? 'ring-2 ring-yellow-400 shadow-[0_0_10px_rgba(250,204,21,0.8)]' : ''}`}>
                         <Avatar avatarId={activeProfile.avatarId} />
                    </div>
                </div>
                
                {ghosts.map(g => (
                    <div key={g.id} style={{ position: 'absolute', top: g.y * TILE_SIZE, left: g.x * TILE_SIZE, width: TILE_SIZE, height: TILE_SIZE, transition: `all ${tickRate * 0.9}ms linear` }}>
                        <GhostIcon color={g.color} frightened={g.mode === 'FRIGHTENED'} />
                    </div>
                ))}
            </div>
            
             {/* Mobile Controls */}
            <div className="mt-6 grid grid-cols-3 grid-rows-3 gap-2 w-48 h-48">
                <div className="col-start-2 row-start-1 flex justify-center items-center">
                    <button
                        onMouseDown={() => handleKeyStart('ArrowUp')}
                        onMouseUp={() => handleKeyEnd('ArrowUp')}
                        onMouseLeave={() => handleKeyEnd('ArrowUp')}
                        onTouchStart={(e) => { e.preventDefault(); handleKeyStart('ArrowUp'); }}
                        onTouchEnd={(e) => { e.preventDefault(); handleKeyEnd('ArrowUp'); }}
                        className="w-14 h-14 bg-white/80 rounded-lg shadow-md flex justify-center items-center text-gray-700 active:bg-gray-200"
                    >
                        <ChevronLeftIcon className="w-8 h-8 rotate-90" />
                    </button>
                </div>
                <div className="col-start-1 row-start-2 flex justify-center items-center">
                    <button
                        onMouseDown={() => handleKeyStart('ArrowLeft')}
                        onMouseUp={() => handleKeyEnd('ArrowLeft')}
                        onMouseLeave={() => handleKeyEnd('ArrowLeft')}
                        onTouchStart={(e) => { e.preventDefault(); handleKeyStart('ArrowLeft'); }}
                        onTouchEnd={(e) => { e.preventDefault(); handleKeyEnd('ArrowLeft'); }}
                        className="w-14 h-14 bg-white/80 rounded-lg shadow-md flex justify-center items-center text-gray-700 active:bg-gray-200"
                    >
                        <ChevronLeftIcon className="w-8 h-8" />
                    </button>
                </div>
                <div className="col-start-3 row-start-2 flex justify-center items-center">
                    <button
                         onMouseDown={() => handleKeyStart('ArrowRight')}
                         onMouseUp={() => handleKeyEnd('ArrowRight')}
                         onMouseLeave={() => handleKeyEnd('ArrowRight')}
                         onTouchStart={(e) => { e.preventDefault(); handleKeyStart('ArrowRight'); }}
                         onTouchEnd={(e) => { e.preventDefault(); handleKeyEnd('ArrowRight'); }}
                         className="w-14 h-14 bg-white/80 rounded-lg shadow-md flex justify-center items-center text-gray-700 active:bg-gray-200"
                    >
                        <ChevronLeftIcon className="w-8 h-8 rotate-180" />
                    </button>
                </div>
                <div className="col-start-2 row-start-3 flex justify-center items-center">
                    <button
                        onMouseDown={() => handleKeyStart('ArrowDown')}
                        onMouseUp={() => handleKeyEnd('ArrowDown')}
                        onMouseLeave={() => handleKeyEnd('ArrowDown')}
                        onTouchStart={(e) => { e.preventDefault(); handleKeyStart('ArrowDown'); }}
                        onTouchEnd={(e) => { e.preventDefault(); handleKeyEnd('ArrowDown'); }}
                        className="w-14 h-14 bg-white/80 rounded-lg shadow-md flex justify-center items-center text-gray-700 active:bg-gray-200"
                    >
                        <ChevronLeftIcon className="w-8 h-8 -rotate-90" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export const MazeMuncher: React.FC<MazeMuncherProps> = ({ onGameEnd, color }) => {
    const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
    if (difficulty === null) {
        return <DifficultySelector onSelectDifficulty={(d) => setDifficulty(d)} color={color} />;
    }
    return <GameComponent difficulty={difficulty} onGameEnd={onGameEnd} color={color} key={`${difficulty}`} />;
}