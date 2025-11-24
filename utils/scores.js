/**
 * Score management utilities for leaderboard and localStorage persistence
 * Stores and retrieves top 10 scores sorted by time (fastest first)
 */

import { showError, showSuccess, ErrorMessages } from './errors';

const STORAGE_KEY = 'sudoku-scores';
const MAX_SCORES = 10;

/**
 * Retrieves all top scores from localStorage
 * @returns {Array} Array of score objects with {name, time, difficulty, hints, date}
 */
export const getTopScores = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error reading scores from localStorage:', error);
    showError(ErrorMessages.STORAGE_READ);
    return [];
  }
};

/**
 * Adds a new score if it qualifies for top 10, sorts by time
 * Validates input data before saving and triggers user notification
 * @param {string} name - Player name
 * @param {number} time - Game completion time in seconds
 * @param {string} difficulty - Difficulty level (easy/medium/hard)
 * @param {number} hints - Number of hints used during game
 * @returns {Array} Updated top 10 scores array
 */
export const addScore = (name, time, difficulty, hints) => {
  try {
    if (!name || time === undefined || !difficulty) {
      console.warn('Invalid score data');
      showError('Invalid score data');
      return getTopScores();
    }

    const scores = getTopScores();
    const newScore = {
      name: name.trim() || 'Anonymous',
      time,
      difficulty,
      hints,
      date: new Date().toISOString(),
    };

    scores.push(newScore);

    // Sort by time (ascending) and keep top 10
    scores.sort((a, b) => a.time - b.time);
    const topScores = scores.slice(0, MAX_SCORES);

    // Save to localStorage
    localStorage.setItem(STORAGE_KEY, JSON.stringify(topScores));
    showSuccess('Score saved!');
    return topScores;
  } catch (error) {
    console.error('Error adding score to localStorage:', error);
    showError(ErrorMessages.SCORE_UPDATE);
    return getTopScores();
  }
};

/**
 * Clears all scores from localStorage (for testing and reset scenarios)
 * @returns {boolean} Success status
 */
export const clearScores = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
    showSuccess('Scores cleared');
    return true;
  } catch (error) {
    console.error('Error clearing scores:', error);
    showError(ErrorMessages.STORAGE_WRITE);
    return false;
  }
};
