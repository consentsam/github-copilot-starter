'use client';

import { useState, useEffect } from 'react';

/**
 * useTheme Hook - Manages dark/light theme with localStorage persistence
 * Automatically applies data-theme attribute to body element for CSS theming
 * @returns {Object} {theme, toggleTheme} - Current theme state and toggle function
 */
export const useTheme = () => {
  const [theme, setTheme] = useState('light');
  const [isMounted, setIsMounted] = useState(false);

  // Initialize theme from localStorage
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem('sudoku-theme') || 'light';
      setTheme(savedTheme);
      document.body.setAttribute('data-theme', savedTheme);
      setIsMounted(true);
    } catch (error) {
      console.error('Error loading theme from localStorage:', error);
      setIsMounted(true);
    }
  }, []);

  // Update document when theme changes
  useEffect(() => {
    if (!isMounted) return;

    try {
      document.body.setAttribute('data-theme', theme);
      localStorage.setItem('sudoku-theme', theme);
    } catch (error) {
      console.error('Error saving theme to localStorage:', error);
    }
  }, [theme, isMounted]);

  const toggleTheme = () => {
    try {
      setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
    } catch (error) {
      console.error('Error toggling theme:', error);
    }
  };

  return { theme, toggleTheme };
};
