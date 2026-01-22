import React, { useState, useEffect, useCallback } from 'react';
import { generateMathQuestions } from '../services/geminiService';
import type { MathQuestion, Badge, Difficulty } from '../types';
import { GradeSelector } from '../components/GradeSelector';
import { DifficultySelector } from '../components/DifficultySelector';
import { QuestionSkeleton } from '../components/skeletons/QuestionSkeleton';
import { useProfiles } from '../hooks/useProfiles';
import { GameCompletionScreen } from '../components/GameCompletionScreen';
import { useLanguage } from '../language/LanguageContext';
import { useSounds } from '../hooks/useSounds';

interface MathWizProps {
  onGameEnd: () => void;
  color: string;
}

const GameComponent: React.FC<MathWizProps & {
  grade: number;
  difficulty: Difficulty;
}> = ({ grade, difficulty, onGameEnd, color }) => {
  const [questions, setQuestions] = useState<MathQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [score, setScore] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFinished, setIsFinished] = useState(false);
  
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
      const fetchedQuestions = await generateMathQuestions(grade, questionCount, difficulty, language);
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
    const newlyEarned = updateGameProgress('MathWiz', finalScore, questions.length);
    setNewBadges(newlyEarned);
    setIsFinished(true);
  };

  const handleAnswerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (feedback) return;

    const answer = parseInt(userAnswer, 10);
    if (isNaN(answer)) return;
    
    if (answer === questions[currentQuestionIndex].answer) {
      setFeedback('correct');
      playSound('correct');
      const newScore = score + 1;
      setScore(newScore);
      setTimeout(() => {
        setFeedback(null);
        setUserAnswer('');
        if (currentQuestionIndex < questions.length - 1) {
          setCurrentQuestionIndex(currentQuestionIndex + 1);
        } else {
          handleFinishGame(newScore);
        }
      }, 1500);
    } else {
      setFeedback('incorrect');
      playSound('incorrect');
    }
  };
  
  const handleContinue = () => {
    playSound('click');
    setFeedback(null);
    setUserAnswer('');
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      handleFinishGame(score);
    }
  };

  const handleRetry = () => {
    playSound('click');
    setFeedback(null);
    setUserAnswer('');
  };

  const resetGame = () => {
    setQuestions([]);
    setCurrentQuestionIndex(0);
    setUserAnswer('');
    setFeedback(null);
    setScore(0);
    setIsLoading(true);
    setError(null);
    setIsFinished(false);
    setNewBadges([]);
    playSound('start');
    fetchQuestions();
  }

  if (isLoading) {
    return <QuestionSkeleton color={color} />;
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

  if (questions.length === 0) {
    return <div className="text-center">No questions loaded.</div>;
  }
  
  const currentQuestion = questions[currentQuestionIndex];
  const feedbackClasses = feedback === 'correct' ? 'bg-green-500' : 'bg-red-500';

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
        <p className="text-2xl md:text-3xl font-semibold text-gray-700 mb-8">{currentQuestion.problem}</p>
        <form onSubmit={handleAnswerSubmit}>
          <input
            type="number"
            value={userAnswer}
            onChange={(e) => setUserAnswer(e.target.value)}
            disabled={!!feedback}
            className={`w-full max-w-sm mx-auto text-center text-3xl p-3 border-4 rounded-lg outline-none transition-all duration-300 ${feedback ? (feedback === 'correct' ? 'border-green-400' : 'border-red-400') : 'border-gray-200 focus:border-blue-400'}`}
            style={{'--focus-color': color} as React.CSSProperties}
          />
          {feedback && <div className={`mt-4 text-white font-bold py-2 px-4 rounded-lg ${feedbackClasses}`}>{feedback.toUpperCase()}!</div>}
          
          {!feedback && (
            <button type="submit" disabled={!userAnswer || !!feedback} className="mt-8 px-10 py-4 text-white font-bold rounded-full shadow-lg transition-all duration-300 transform hover:scale-105 disabled:bg-gray-400 disabled:cursor-not-allowed" style={{backgroundColor: color}}>
              {t('submit')}
            </button>
          )}

          {feedback === 'incorrect' && (
            <div className="mt-8 flex gap-4 justify-center">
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
        </form>
      </div>
    </div>
  );
};


export const MathWiz: React.FC<MathWizProps> = ({ onGameEnd, color }) => {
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