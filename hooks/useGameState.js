'use client';

import { useState, useEffect } from 'react';
import { generatePuzzle, solvePuzzle, isValid } from '@/lib/sudoku';

/**
 * useGameState Hook - Manages complete Sudoku game state and logic
 * Handles puzzle generation, validation, hints, and completion detection
 * @returns {Object} Game state and control functions
 */
export const useGameState = () => {
  const [board, setBoard] = useState([]);
  const [initialBoard, setInitialBoard] = useState([]);
  const [solution, setSolution] = useState([]);
  const [difficulty, setDifficulty] = useState('medium');
  const [conflicts, setConflicts] = useState(new Set());
  const [isComplete, setIsComplete] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintedCells, setHintedCells] = useState(new Set());
  const [incorrectCells, setIncorrectCells] = useState(new Set());

  /**
   * Generates and initializes a new game with specified difficulty
   * @param {string} selectedDifficulty - Difficulty level (easy/medium/hard)
   */
  const startNewGame = (selectedDifficulty = 'medium') => {
    try {
      setDifficulty(selectedDifficulty);
      const puzzle = generatePuzzle(selectedDifficulty);
      const solved = solvePuzzle(puzzle);

      setInitialBoard(puzzle.map(row => [...row]));
      setBoard(puzzle.map(row => [...row]));
      setSolution(solved || []);
      setConflicts(new Set());
      setHintedCells(new Set());
      setHintsUsed(0);
      setIsComplete(false);
    } catch (error) {
      console.error('Error starting new game:', error);
    }
  };

  /**
   * Updates a cell value and detects conflicts in real-time
   * Prevents modification of prefilled or hinted cells
   * @param {number} row - Cell row index
   * @param {number} col - Cell column index
   * @param {string|number} value - New cell value
   */
  const updateCell = (row, col, value) => {
    try {
      let num = value ? parseInt(value, 10) : 0;
      if (isNaN(num)) num = 0; // Prevent NaN from entering the board
      if (initialBoard[row]?.[col] !== 0) return; // Can't modify prefilled cells

      const newBoard = board.map(r => [...r]);
      newBoard[row][col] = num;
      setBoard(newBoard);

      // Update conflicts
      const newConflicts = new Set();
      for (let c = 0; c < 9; c++) {
        if (c !== col && newBoard[row][c] === num) {
          newConflicts.add(`${row}-${c}`).add(`${row}-${col}`);
        }
      }
      for (let r = 0; r < 9; r++) {
        if (r !== row && newBoard[r][col] === num) {
          newConflicts.add(`${r}-${col}`).add(`${row}-${col}`);
        }
      }
      setConflicts(newConflicts);

      // Clear incorrect highlighting if cell is corrected
      const cellKey = `${row}-${col}`;
      if (num === solution[row][col]) {
        const newIncorrectCells = new Set(incorrectCells);
        newIncorrectCells.delete(cellKey);
        setIncorrectCells(newIncorrectCells);
      }
    } catch (error) {
      console.error('Error updating cell:', error);
    }
  };

  /**
   * Checks board against solution, highlights incorrect user-entered cells
   * Excludes prefilled and hinted cells from validation
   * @returns {boolean} True if board matches solution completely
   */
  const checkBoard = () => {
    try {
      const newIncorrectCells = new Set();

      for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
          const cellKey = `${row}-${col}`;
          const cellValue = board[row]?.[col];
          const solutionValue = solution[row]?.[col];
          const isPrefilled = initialBoard[row]?.[col] !== 0;
          const isHinted = hintedCells.has(cellKey);

          // Only check user-entered cells (not prefilled or hinted)
          if (!isPrefilled && !isHinted && cellValue !== 0 && cellValue !== solutionValue) {
            newIncorrectCells.add(cellKey);
          }
        }
      }

      setIncorrectCells(newIncorrectCells);

      // Check if board is complete and correct
      const isMatch = board.every((row, i) =>
        row.every((cell, j) => cell === solution[i]?.[j])
      );
      setIsComplete(isMatch && newIncorrectCells.size === 0);

      return isMatch;
    } catch (error) {
      console.error('Error checking board:', error);
      return false;
    }
  };

  /**
   * Reveals a random empty cell from the solution
   * Increments hints counter and marks cell as permanently disabled
   */
  const handleHint = () => {
    try {
      const emptyCells = [];
      for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
          const cellKey = `${i}-${j}`;
          if (board[i][j] === 0 && initialBoard[i][j] === 0 && !hintedCells.has(cellKey)) {
            emptyCells.push([i, j]);
          }
        }
      }

      if (emptyCells.length === 0) {
        console.warn('No empty cells available for hints');
        return;
      }

      const [row, col] = emptyCells[Math.floor(Math.random() * emptyCells.length)];
      const correctValue = solution[row][col];
      
      // Update board with hint
      const newBoard = board.map(r => [...r]);
      newBoard[row][col] = correctValue;
      setBoard(newBoard);

      // Mark cell as hinted and disable
      const newHintedCells = new Set(hintedCells);
      newHintedCells.add(`${row}-${col}`);
      setHintedCells(newHintedCells);
      
      setHintsUsed((prev) => prev + 1);
    } catch (error) {
      console.error('Error providing hint:', error);
    }
  };

  /**
   * Checks if puzzle is complete (all cells filled and correct)
   * Triggered automatically by board watcher useEffect
   * @returns {boolean} True if puzzle solved
   */
  const checkCompletion = () => {
    try {
      // Check if all cells are filled
      const allFilled = board.every((row) => row.every((cell) => cell !== 0));
      
      if (!allFilled) return false;

      // Check if board matches solution
      const isCorrect = board.every((row, i) =>
        row.every((cell, j) => cell === solution[i]?.[j])
      );

      if (isCorrect) {
        setIsComplete(true);
        // Trigger congratulations message (parent component handles display)
        return true;
      }

      return false;
    } catch (error) {
      console.error('Error checking completion:', error);
      return false;
    }
  };

  // Watch board changes to check for completion
  useEffect(() => {
    if (board.length === 0) return;
    
    try {
      const allFilled = board.every((row) => row.every((cell) => cell !== 0));
      if (allFilled) {
        const isCorrect = board.every((row, i) =>
          row.every((cell, j) => cell === solution[i]?.[j])
        );
        if (isCorrect) {
          setIsComplete(true);
        }
      }
    } catch (error) {
      console.error('Error in completion watcher:', error);
    }
  }, [board, solution]);

  return {
    board,
    initialBoard,
    difficulty,
    conflicts,
    incorrectCells,
    isComplete,
    hintsUsed,
    hintedCells,
    startNewGame,
    updateCell,
    checkBoard,
    checkCompletion,
    handleHint,
  };
};
