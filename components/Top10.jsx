'use client';

/**
 * Formats time in seconds to mm:ss format
 * @param {number} seconds - Time in seconds
 * @returns {string} Formatted time string
 */
const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
};

/**
 * Top10 Component - Displays leaderboard with top 10 scores
 * @param {Object[]} scores - Array of score objects {name, time, difficulty, hints}
 * @returns {JSX.Element} Leaderboard table with sorting and empty state
 */
export default function Top10({ scores = [] }) {
  return (
    <div className="top10-container">
      <h2>Top 10 Scores</h2>
      <table className="leaderboard">
        <thead>
          <tr>
            <th>Rank</th>
            <th>Name</th>
            <th>Time</th>
            <th>Difficulty</th>
            <th>Hints</th>
          </tr>
        </thead>
        <tbody>
          {scores.length > 0 ? (
            scores.map((score, index) => (
              <tr
                key={`${score.name}-${score.time}-${index}`}
                className={index % 2 === 0 ? 'even-row' : 'odd-row'}
              >
                <td>{index + 1}</td>
                <td>{score.name || 'Anonymous'}</td>
                <td>{score.time ? formatTime(score.time) : '-'}</td>
                <td className="difficulty-badge">{score.difficulty || '-'}</td>
                <td>{score.hints || 0}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="5" className="no-scores">
                No scores yet. Play a game to get on the leaderboard!
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
