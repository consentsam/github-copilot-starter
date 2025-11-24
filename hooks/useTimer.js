'use client';

import { useState, useEffect } from 'react';

/**
 * useTimer Hook - Manages elapsed game time with pause/reset controls
 * Increments every second when active, cleans up interval on unmount
 * @returns {Object} {elapsedSeconds, start, pause, reset, isActive} - State and controls
 */
export const useTimer = () => {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    try {
      let interval = null;

      if (isActive) {
        interval = setInterval(() => {
          setElapsedSeconds((prev) => prev + 1);
        }, 1000);
      }

      return () => {
        if (interval) clearInterval(interval);
      };
    } catch (error) {
      console.error('Timer error:', error);
      setIsActive(false);
    }
  }, [isActive]);

  const start = () => {
    try {
      setIsActive(true);
    } catch (error) {
      console.error('Error starting timer:', error);
    }
  };

  const pause = () => {
    try {
      setIsActive(false);
    } catch (error) {
      console.error('Error pausing timer:', error);
    }
  };

  const reset = () => {
    try {
      setElapsedSeconds(0);
      setIsActive(false);
    } catch (error) {
      console.error('Error resetting timer:', error);
    }
  };

  return { elapsedSeconds, start, pause, reset, isActive };
};
