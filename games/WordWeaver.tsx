import React, { useState, useEffect, useCallback } from 'react';
import { generateVocabQuestions } from '../services/geminiService';
import type { VocabQuestion, Badge, Difficulty } from '../types';
import { GradeSelector } from '../components/GradeSelector';
import { DifficultySelector } from '../components/DifficultySelector';
import { MultipleChoiceSkeleton } from '../components/skeletons/MultipleChoiceSkeleton';
import { useProfiles } from '../hooks/useProfiles';
import { GameCompletionScreen } from '../components/GameCompletionScreen';
import { useLanguage } from '../language/LanguageContext';
import { useSounds } from '../hooks/useSounds';

interface WordWeaverProps {
  onGameEnd: () => void;
  color: string;
}

const GameComponent: React.FC<WordWeaverProps & { grade: number, difficulty: Difficulty }> = ({ grade, difficulty, onGameEnd, color }) => {
  const [questions, setQuestions] = useState<VocabQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFinished, setIsFinished] = useState(false);
  const [score, setScore] = useState(0);
  const [incorrectlyAnsweredIndices, setIncorrectlyAnsweredIndices] = useState<Set<number>>(new Set());

  const { updateGameProgress } = useProfiles();
  const { language, t } = useLanguage();
  const { playSound } = useSounds();
  const [newBadges, setNewBadges] = useState<Badge[]>([]);

  const questionCount = difficulty === 'easy' ? 3 : difficulty === 'medium' ? 5 : 7;

  const fetchQuestions = useCallback(async () => {
    if (grade === null || difficulty === null) return;
    setIsLoading(true);
    setError(null);
    try {
      const fetchedQuestions = await generateVocabQuestions(grade, questionCount, difficulty, language);
      setQuestions(fetchedQuestions);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [grade, difficulty, language, questionCount]);

  useEffect(() => {
      playSound('start');
      fetchQuestions();
  }, [fetchQuestions, playSound]);

  const handleFinishGame = (finalScore: number) => {
    const newlyEarned = updateGameProgress('WordWeaver', finalScore, questions.length);
    setNewBadges(newlyEarned);
    setIsFinished(true);
  };

  const handleOptionSelect = (option: string) => {
    if (feedback) return;
    setSelectedOption(option);
    playSound('click');

    if (option === questions[currentQuestionIndex]?.correctAnswer) {
      setFeedback('correct');
      playSound('correct');
      
      const wasIncorrectBefore = incorrectlyAnsweredIndices.has(currentQuestionIndex);
      const newScore = wasIncorrectBefore ? score : score + 1;
      
      if (!wasIncorrectBefore) {
        setScore(newScore);
      }

      setTimeout(() => {
        setSelectedOption(null);
        setFeedback(null);
        if (currentQuestionIndex < questions.length - 1) {
          setCurrentQuestionIndex(currentQuestionIndex + 1);
        } else {
          handleFinishGame(newScore);
        }
      }, 2000);
    } else {
      setFeedback('incorrect');
      playSound('incorrect');
      setIncorrectlyAnsweredIndices(prev => {
        const newSet = new Set(prev);
        newSet.add(currentQuestionIndex);
        return newSet;
      });
    }
  };
  
  const handleContinue = () => {
    playSound('click');
    setSelectedOption(null);
    setFeedback(null);
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      handleFinishGame(score);
    }
  };

  const handleRetry = () => {
    playSound('click');
    setSelectedOption(null);
    setFeedback(null);
  };

  const resetGame = () => {
    setQuestions([]);
    setCurrentQuestionIndex(0);
    setSelectedOption(null);
    setFeedback(null);
    setIsLoading(true);
    setError(null);
    setIsFinished(false);
    setNewBadges([]);
    setScore(0);
    setIncorrectlyAnsweredIndices(new Set());
    playSound('start');
    fetchQuestions();
  }

  if (isLoading) {
    return <MultipleChoiceSkeleton color={color} />;
  }

  if (error) {
    return <div className="text-center text-red-500">{error}</div>;
  }
  
  if (isFinished) {
    return (
        <GameCompletionScreen
            score={score}
            totalQuestions={questions.length}
            pointsEarned={score * 10}
            newBadges={newBadges}
            onPlayAgain={resetGame}
            onBackToMenu={onGameEnd}
            color={color}
        />
    );
  }

  if (!questions.length) {
    return <div className="text-center">No question loaded.</div>;
  }
  
  const currentQuestion = questions[currentQuestionIndex];

  const getButtonClass = (option: string) => {
    if (!feedback) {
        return `bg-white hover:bg-gray-100 text-gray-700`;
    }
    if (option === currentQuestion.correctAnswer) {
        return `bg-green-500 text-white`;
    }
    if (option === selectedOption && option !== currentQuestion.correctAnswer) {
        return `bg-red-500 text-white`;
    }
    return `bg-white text-gray-700 opacity-60`;
  }

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col items-center p-4">
      <div className="w-full mb-4">
          <div className="flex justify-between font-bold text-lg mb-2">
            <span>{t('question')} {currentQuestionIndex + 1} / {questions.length}</span>
            <span style={{color}}>{t('score')}: {score}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-4">
              <div className="h-4 rounded-full transition-all duration-500" style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%`, backgroundColor: color }}></div>
          </div>
      </div>
      <div className="w-full text-center bg-white p-8 rounded-2xl shadow-lg">
        <p className="text-2xl md:text-3xl font-semibold text-gray-700 mb-4">{t('wordWeaverPrompt')}</p>
        <h2 className="text-4xl md:text-5xl font-extrabold mb-8" style={{color}}>{currentQuestion.word}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentQuestion.options.map((option, index) => (
                <button 
                    key={index}
                    onClick={() => handleOptionSelect(option)}
                    disabled={!!feedback}
                    className={`p-4 rounded-lg text-left text-lg shadow-sm transition-all duration-300 transform hover:scale-105 disabled:cursor-not-allowed ${getButtonClass(option)}`}
                >
                    {option}
                </button>
            ))}
        </div>
        {feedback === 'incorrect' && (
          <div className="mt-8 flex gap-4 justify-center animate-fade-in-up">
            <button 
              type="button" 
              onClick={handleRetry} 
              className="px-8 py-3 bg-white text-gray-700 rounded-full shadow-md font-semibold hover:bg-gray-100 transition-all border border-gray-200"
            >
              {t('retry')}
            </button>
            <button 
              type="button" 
              onClick={handleContinue} 
              className="px-8 py-3 rounded-full shadow-lg text-white font-semibold transition-transform hover:scale-105" style={{ backgroundColor: color }}
            >
              {t('continue')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export const WordWeaver: React.FC<WordWeaverProps> = ({ onGameEnd, color }) => {
    const [grade, setGrade] = useState<number | null>(null);
    const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
    
    if (grade === null) {
        return <GradeSelector onSelectGrade={(g) => setGrade(g)} color={color} />;
    }

    if (difficulty === null) {
        return <DifficultySelector onSelectDifficulty={(d) => setDifficulty(d)} color={color} />;
    }

    return <GameComponent 
        grade={grade} 
        difficulty={difficulty}
        onGameEnd={onGameEnd}
        color={color}
        key={`${grade}-${difficulty}`}
    />
}