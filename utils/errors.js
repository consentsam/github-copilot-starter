/**
 * Error handling and notification utilities with user-friendly messaging
 * Dispatches custom 'showToast' events for cross-component notifications
 */

export const ErrorMessages = {
  PUZZLE_GENERATION: 'Failed to generate puzzle',
  PUZZLE_SOLVING: 'Cannot solve this puzzle',
  STORAGE_READ: 'Error loading saved data',
  STORAGE_WRITE: 'Error saving data',
  SCORE_UPDATE: 'Failed to save score',
  INVALID_MOVE: 'Invalid move',
  NO_HINTS: 'No more hints available',
};

/**
 * Displays user-friendly error toast notification
 * @param {string} message - Error message (truncated to 50 chars)
 */
export const showError = (message) => {
  try {
    // Simple toast fallback using alert (can be enhanced with toast library)
    if (typeof window !== 'undefined') {
      // Truncate to 50 chars
      const displayMsg = message.substring(0, 50);
      console.warn('⚠️ ' + displayMsg);  // Use warn instead of error to prevent Next.js overlay
      
      // Dispatch custom event for toast component
      const event = new CustomEvent('showToast', {
        detail: { message: displayMsg, type: 'error' },
      });
      window.dispatchEvent(event);
    }
  } catch (err) {
    console.error('Error showing notification:', err);
  }
};

/**
 * Displays user-friendly success toast notification
 * @param {string} message - Success message (truncated to 50 chars)
 */
export const showSuccess = (message) => {
  try {
    if (typeof window !== 'undefined') {
      const displayMsg = message.substring(0, 50);
      console.log('✓ ' + displayMsg);
      
      const event = new CustomEvent('showToast', {
        detail: { message: displayMsg, type: 'success' },
      });
      window.dispatchEvent(event);
    }
  } catch (err) {
    console.error('Error showing success notification:', err);
  }
};

/**
 * Safe localStorage wrapper with error handling and fallback values
 * All operations catch errors and log without crashing application
 */
export const safeStorage = {
  /**
   * Safely retrieves and parses JSON from localStorage
   * @param {string} key - Storage key
   * @param {*} defaultValue - Fallback value if read fails
   * @returns {*} Parsed value or defaultValue
   */
  getItem: (key, defaultValue = null) => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.error(`Storage read error (${key}):`, error);
      showError(ErrorMessages.STORAGE_READ);
      return defaultValue;
    }
  },

  setItem: (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error(`Storage write error (${key}):`, error);
      showError(ErrorMessages.STORAGE_WRITE);
      return false;
    }
  },

  /**
   * Safely removes item from localStorage
   * @param {string} key - Storage key
   * @returns {boolean} Success status
   */
  removeItem: (key) => {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error(`Storage delete error (${key}):`, error);
      return false;
    }
  },
};
