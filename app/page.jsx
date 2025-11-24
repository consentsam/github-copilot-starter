'use client';

import { useState, useEffect } from 'react';
import GameBoard from '@/components/GameBoard';
import Top10 from '@/components/Top10';
import { Toast } from '@/components/Toast';
import { useGameState } from '@/hooks/useGameState';
import { useTimer } from '@/hooks/useTimer';
import { useTheme } from '@/hooks/useTheme';
import { showError, showSuccess, ErrorMessages } from '@/utils/errors';

export default function Home() {
  const [isLoading, setIsLoading] = useState(false);
  const [selectedDifficulty, setSelectedDifficulty] = useState('medium');
  const {
    board,
    initialBoard,
    difficulty,
    conflicts,
    hintedCells,
    startNewGame,
    updateCell,
    checkBoard,
    handleHint,
    isComplete
  } = useGameState();
  const { elapsedSeconds, start: startTimer, reset: resetTimer } = useTimer();
  const { theme, toggleTheme } = useTheme();

  // Initialize game on mount
  useEffect(() => {
    startNewGame(selectedDifficulty);
    startTimer();
  }, []); // Run only once on mount

  const handleDifficultyChange = async (e) => {
    try {
      setIsLoading(true);
      const newDifficulty = e.target.value;
      setSelectedDifficulty(newDifficulty);
      resetTimer();
      startNewGame(newDifficulty);
      setTimeout(() => startTimer(), 100); // Start timer after game loads
      setIsLoading(false);
    } catch (error) {
      console.error('Error changing difficulty:', error);
      showError(ErrorMessages.PUZZLE_GENERATION);
      setIsLoading(false);
    }
  };

  const handleCheckClick = () => {
    try {
      const isCorrect = checkBoard();
      if (isCorrect) {
        showSuccess('Puzzle solved! 🎉');
      } else {
        showError('Some cells are incorrect');
      }
    } catch (error) {
      console.error('Error checking board:', error);
      showError('Check failed');
    }
  };

  const handleHintClick = () => {
    try {
      handleHint();
      showSuccess('Hint revealed!');
    } catch (error) {
      console.error('Error getting hint:', error);
      showError(ErrorMessages.NO_HINTS);
    }
  };

  const handleNewGame = () => {
    try {
      setIsLoading(true);
      resetTimer();
      startNewGame(selectedDifficulty);
      setTimeout(() => startTimer(), 100); // Start timer after game loads
      setIsLoading(false);
      showSuccess('New game started');
    } catch (error) {
      console.error('Error starting new game:', error);
      showError(ErrorMessages.PUZZLE_GENERATION);
      setIsLoading(false);
    }
  };

  return (
    <div className="container">
      <Toast />
      
      <header className="header">
        <h1>Sudoku Game</h1>
        <button className="dark-mode-toggle" onClick={toggleTheme} aria-label="Toggle dark mode">
          {theme === 'light' ? '🌙' : '☀️'}
        </button>
      </header>

      <div className="controls">
        <div className="control-group">
          <label htmlFor="difficulty">Difficulty:</label>
          <select 
            id="difficulty" 
            className="difficulty-selector"
            value={selectedDifficulty}
            onChange={handleDifficultyChange}
            disabled={isLoading}
          >
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>

        <div className="timer">
          <span className="timer-label">Time:</span>
          <span className="timer-value">{Math.floor(elapsedSeconds / 60)}:{String(elapsedSeconds % 60).padStart(2, '0')}</span>
        </div>

        <div className="action-buttons">
          <button className="btn btn-new" onClick={handleNewGame} disabled={isLoading}>
            {isLoading ? 'Loading...' : 'New Game'}
          </button>
          <button className="btn btn-hint" onClick={handleHintClick} disabled={isLoading}>
            Hint
          </button>
          <button className="btn btn-check" onClick={handleCheckClick} disabled={isLoading}>
            Check
          </button>
        </div>
      </div>

      <main className="game-section">
        <GameBoard
          board={board}
          initialBoard={initialBoard}
          onCellChange={updateCell}
          conflicts={conflicts}
          hintedCells={hintedCells}
          disabled={isLoading}
        />
      </main>

      <aside className="leaderboard-section">
        <Top10 />
      </aside>
    </div>
  );
}
