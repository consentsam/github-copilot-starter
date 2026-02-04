/**
 * Sudoku Game Logic - ES6+ Implementation
 * Pure functions for puzzle generation, solving, and validation
 */

const SIZE = 9;
const EMPTY = 0;
const SUBGRID_SIZE = 3;

/**
 * Creates an empty 9x9 board filled with zeros
 * @returns {number[][]} Empty board
 */
const createEmptyBoard = () => {
  return Array.from({ length: SIZE }, () => Array(SIZE).fill(EMPTY));
};

/**
 * Checks for conflicting cells when placing a value
 * Returns Set of conflicting cell keys (format: 'row-col')
 * @param {number[][]} board - Current board state
 * @param {number} row - Row index of placement
 * @param {number} col - Column index of placement
 * @param {number} value - Value to check (1-9)
 * @returns {Set<string>} Set of conflicting cell coordinates
 */
export const checkConflicts = (board, row, col, value) => {
  try {
    const conflicts = new Set();
    if (value === EMPTY) return conflicts;

    // Check row conflicts
    for (let c = 0; c < SIZE; c++) {
      if (c !== col && board[row][c] === value) {
        conflicts.add(`${row}-${c}`).add(`${row}-${col}`);
      }
    }

    // Check column conflicts
    for (let r = 0; r < SIZE; r++) {
      if (r !== row && board[r][col] === value) {
        conflicts.add(`${r}-${col}`).add(`${row}-${col}`);
      }
    }

    // Check 3x3 box conflicts
    const startRow = row - (row % SUBGRID_SIZE);
    const startCol = col - (col % SUBGRID_SIZE);
    for (let i = startRow; i < startRow + SUBGRID_SIZE; i++) {
      for (let j = startCol; j < startCol + SUBGRID_SIZE; j++) {
        if ((i !== row || j !== col) && board[i][j] === value) {
          conflicts.add(`${i}-${j}`).add(`${row}-${col}`);
        }
      }
    }

    return conflicts;
  } catch (error) {
    console.error('Error checking conflicts:', error);
    return new Set();
  }
};

/**
 * Deep copies a 2D array
 * @param {number[][]} arr - Array to copy
 * @returns {number[][]} Deep copy of array
 */
const deepCopy = (arr) => arr.map(row => [...row]);

/**
 * Checks if placing a number at (row, col) is valid per Sudoku rules
 * @param {number[][]} board - Current board state
 * @param {number} row - Row index
 * @param {number} col - Column index
 * @param {number} num - Number to validate (1-9)
 * @returns {boolean} True if move is legal
 */
export const isValid = (board, row, col, num) => {
  try {
    // Check row
    if (board[row].includes(num)) return false;

    // Check column
    if (board.some((r) => r[col] === num)) return false;

    // Check 3x3 subgrid
    const startRow = row - (row % SUBGRID_SIZE);
    const startCol = col - (col % SUBGRID_SIZE);
    for (let i = startRow; i < startRow + SUBGRID_SIZE; i++) {
      for (let j = startCol; j < startCol + SUBGRID_SIZE; j++) {
        if (board[i][j] === num) return false;
      }
    }

    return true;
  } catch (error) {
    console.error('Error validating move:', error);
    return false;
  }
};

/**
 * Recursively solves a Sudoku board using backtracking
 * @param {number[][]} board - Board to solve (mutates)
 * @returns {boolean} True if solvable
 */
const solveBoardRecursive = (board) => {
  for (let row = 0; row < SIZE; row++) {
    for (let col = 0; col < SIZE; col++) {
      if (board[row][col] === EMPTY) {
        for (let num = 1; num <= SIZE; num++) {
          if (isValid(board, row, col, num)) {
            board[row][col] = num;
            if (solveBoardRecursive(board)) return true;
            board[row][col] = EMPTY;
          }
        }
        return false;
      }
    }
  }
  return true;
};

/**
 * Solves a given Sudoku board
 * @param {number[][]} board - Board to solve
 * @returns {number[][] | null} Solved board or null if unsolvable
 */
export const solvePuzzle = (board) => {
  try {
    const copiedBoard = deepCopy(board);
    const solvable = solveBoardRecursive(copiedBoard);
    return solvable ? copiedBoard : null;
  } catch (error) {
    console.error('Error solving puzzle:', error);
    return null;
  }
};

/**
 * Generates a filled valid Sudoku board
 * @param {number[][]} board - Empty board to fill (mutates)
 * @returns {boolean} True if successfully filled
 */
const fillBoardWithNumbers = (board) => {
  for (let row = 0; row < SIZE; row++) {
    for (let col = 0; col < SIZE; col++) {
      if (board[row][col] === EMPTY) {
        const numbers = Array.from({ length: SIZE }, (_, i) => i + 1).sort(
          () => Math.random() - 0.5
        );

        for (const num of numbers) {
          if (isValid(board, row, col, num)) {
            board[row][col] = num;
            if (fillBoardWithNumbers(board)) return true;
            board[row][col] = EMPTY;
          }
        }
        return false;
      }
    }
  }
  return true;
};

/**
 * Generates a Sudoku puzzle with specified difficulty
 * @param {string} difficulty - 'easy' | 'medium' | 'hard'
 * @returns {number[][]} Puzzle board with clues
 */
export const generatePuzzle = (difficulty = 'medium') => {
  try {
    const clueMap = { easy: 45, medium: 35, hard: 25 };
    const clues = clueMap[difficulty] || clueMap.medium;

    const board = createEmptyBoard();
    fillBoardWithNumbers(board);

    let removals = SIZE * SIZE - clues;
    const puzzleBoard = deepCopy(board);

    // Attempt to remove numbers while maintaining unique solution
    let attempts = removals * 2; // Safety break to prevent infinite loops
    while (removals > 0 && attempts > 0) {
      const row = Math.floor(Math.random() * SIZE);
      const col = Math.floor(Math.random() * SIZE);

      if (puzzleBoard[row][col] !== EMPTY) {
        const temp = puzzleBoard[row][col];
        puzzleBoard[row][col] = EMPTY;

        // Check if unique solution is preserved
        if (!hasUniqueSolution(puzzleBoard)) {
          puzzleBoard[row][col] = temp; // Put it back if not unique
        } else {
          removals--;
        }
      }
      attempts--;
    }

    return puzzleBoard;
  } catch (error) {
    console.error('Error generating puzzle:', error);
    return createEmptyBoard();
  }
};

/**
 * Verifies that a puzzle has exactly one unique solution using backtracking
 * Optimized to stop after finding 2 solutions for performance
 * Algorithm: Recursively tries all numbers at empty cells and counts valid complete solutions
 * @param {number[][]} board - Puzzle board to verify
 * @returns {boolean} True if puzzle has exactly one unique solution
 */
export const hasUniqueSolution = (board) => {
  try {
    let solutionCount = 0;
    const testBoard = deepCopy(board);

    const countSolutions = () => {
      // Early exit optimization: stop if more than one solution found
      if (solutionCount > 1) return;

      // Find first empty cell
      for (let row = 0; row < SIZE; row++) {
        for (let col = 0; col < SIZE; col++) {
          if (testBoard[row][col] === EMPTY) {
            // Try each number 1-9
            for (let num = 1; num <= SIZE; num++) {
              if (isValid(testBoard, row, col, num)) {
                testBoard[row][col] = num;
                countSolutions();
                testBoard[row][col] = EMPTY;
              }
            }
            return; // Backtrack after trying all numbers
          }
        }
      }

      // No empty cells found = valid complete solution
      solutionCount++;
    };

    countSolutions();
    return solutionCount === 1;
  } catch (error) {
    console.error('Error checking unique solution:', error);
    return false;
  }
};
