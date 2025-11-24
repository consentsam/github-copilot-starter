'use client';

import styles from './GameBoard.module.css';

/**
 * GameBoard Component - Renders 9x9 Sudoku grid with event delegation
 * @param {number[][]} board - 2D array of cell values
 * @param {number[][]} initialBoard - Original puzzle board (for detecting prefilled cells)
 * @param {function} onCellChange - Callback fired on cell change (row, col, value)
 * @param {Set<string>} conflicts - Set of conflicting cell keys
 * @param {Set<string>} hintedCells - Set of cells that were filled by hints
 * @param {boolean} disabled - Disables all cells when true
 * @returns {JSX.Element} Game board grid
 */
export default function GameBoard({ board, initialBoard, onCellChange, conflicts = new Set(), hintedCells = new Set(), disabled = false }) {
  // Event delegation handler for all cell changes
  const handleBoardChange = (event) => {
    const { dataset, value } = event.target;
    if (dataset.row !== undefined && dataset.col !== undefined && !event.target.disabled) {
      onCellChange?.(parseInt(dataset.row), parseInt(dataset.col), value);
    }
  };

  return (
    <div className={styles.gameBoard} onChange={handleBoardChange}>
      {board && board.map((row, rowIndex) => (
        <div key={rowIndex} className={styles.boardRow}>
          {row.map((cellValue, colIndex) => {
            const cellKey = `${rowIndex}-${colIndex}`;
            const isConflict = conflicts.has(cellKey);
            const isHinted = hintedCells.has(cellKey);
            const isPrefilled = initialBoard?.[rowIndex]?.[colIndex] !== 0 && initialBoard?.[rowIndex]?.[colIndex] !== undefined;

            const cellClasses = [
              styles.cell,
              isPrefilled && styles.prefilled,
              isHinted && styles.hinted,
              isConflict && styles.conflict
            ].filter(Boolean).join(' ');

            return (
              <input
                key={cellKey}
                type="text"
                maxLength="1"
                inputMode="numeric"
                data-row={rowIndex}
                data-col={colIndex}
                value={cellValue || ''}
                onChange={() => {}} // Empty handler to suppress React warning
                className={cellClasses}
                disabled={disabled || isPrefilled || isHinted}
                readOnly={disabled || isPrefilled || isHinted}
                aria-label={`Row ${rowIndex + 1}, Column ${colIndex + 1}`}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}
