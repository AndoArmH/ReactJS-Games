import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './Scores.css'; // Assuming you have a CSS file for Scores

const Scores = () => {
  const [scores, setScores] = useState({
    'Schulte Game': [],
    'Country Guesser': [],
    'Math Game': [],
    'Memory Game': [] // Added Memory Game
  });

  // Fetches scores from the database
  const fetchScores = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/get-scores');
      const data = await response.json();
      const organizedScores = {
        'Schulte Game': [],
        'Country Guesser': [],
        'Math Game': [],
        'Memory Game': [] // Added Memory Game
      };
      data.forEach(score => {
        if (organizedScores[score.game]) {
          organizedScores[score.game].push(score);
        }
      });
      Object.keys(organizedScores).forEach(game => {
        organizedScores[game].sort((a, b) => b.score - a.score);
      });
      setScores(organizedScores);
    } catch (error) {
      console.error('Error fetching scores:', error);
    }
  };

  useEffect(() => {
    fetchScores();
  }, []);

  return (
    <div className="scores-page">
      <nav className="navbar">
        <Link to="/">Home</Link>
        <Link to="/country-guesser">Country Guesser</Link>
        <Link to="/math-game">Math Game</Link>
        <Link to="/memory-game">Memory Game</Link> {/* Added link to Memory Game */}
        <Link to="/scores">Scores</Link>
      </nav>

      <div className="scores-container">
        {Object.keys(scores).map(game => (
          <div key={game} className="scoreboard">
            <h2>{game}</h2>
            <div className="scores-list">
              {scores[game].length === 0 ? (
                <p>No scores yet</p>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Rank</th>
                      <th>Username</th>
                      <th>Score</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {scores[game].map((score, index) => (
                      <tr key={score.id}>
                        <td>{index + 1}</td>
                        <td>{score.username}</td>
                        <td>{score.score}</td>
                        <td>{new Date(score.created_at).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Scores;