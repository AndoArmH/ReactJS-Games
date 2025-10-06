import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './MemoryGame.css';

const MemoryGame = () => {
  const [gameData, setGameData] = useState(null);
  const [flippedCards, setFlippedCards] = useState([]);
  const [matchedPairs, setMatchedPairs] = useState([]);
  const [showInstructions, setShowInstructions] = useState(true);
  const [gameWon, setGameWon] = useState(false);
  const [gameLost, setGameLost] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [theme, setTheme] = useState('light'); // Light/dark mode state
  const [timer, setTimer] = useState(60); // 1-minute timer
  const [score, setScore] = useState(100); // Scoring system

  useEffect(() => {
    fetchGameData();
  }, []);

  // Timer countdown logic
  useEffect(() => {
    let interval;
    if (!showInstructions && !gameWon && !gameLost && timer > 0) {
      interval = setInterval(() => {
        setTimer(prev => {
          if (prev <= 1) {
            clearInterval(interval);
            setGameLost(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [showInstructions, gameWon, gameLost, timer]);

  const fetchGameData = async () => {
    try {
      const response = await fetch('https://shadify.yurace.pro/api/memory/generator');
      const data = await response.json();
      setGameData(data);
    } catch (error) {
      console.error('Error fetching game data:', error);
    }
  };

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const handleCardClick = (rowIndex, colIndex) => {
    if (isChecking || gameWon || gameLost || showInstructions || timer <= 0) return;
    
    const clickedCard = { row: rowIndex, col: colIndex, value: gameData.grid[rowIndex][colIndex] };
    
    // Prevent clicking the same card twice
    if (flippedCards.length === 1 && 
        flippedCards[0].row === rowIndex && 
        flippedCards[0].col === colIndex) {
      return;
    }
    
    const newFlippedCards = [...flippedCards, clickedCard];
    setFlippedCards(newFlippedCards);
    
    if (newFlippedCards.length === 2) {
      setIsChecking(true);
      checkForMatch(newFlippedCards);
    }
  };

  const checkForMatch = (cards) => {
    const [card1, card2] = cards;
    
    if (card1.value === card2.value) {
      // Cards match
      const newMatchedPairs = [...matchedPairs, card1, card2];
      setMatchedPairs(newMatchedPairs);
      setScore(prev => Math.min(prev + 20, 999)); // +20 for match, cap at 999 to prevent overflow
      
      // Check if all pairs are matched
      if (newMatchedPairs.length === 16) {
        setGameWon(true);
      }
      
      setFlippedCards([]);
      setIsChecking(false);
    } else {
      // Cards don't match - flip back after 2 seconds and deduct points
      setScore(prev => {
        const newScore = prev - 10;
        if (newScore <= 0) {
          setGameLost(true);
          return 0;
        }
        return newScore;
      });
      
      setTimeout(() => {
        setFlippedCards([]);
        setIsChecking(false);
      }, 2000);
    }
  };

  const isCardFlipped = (row, col) => {
    return flippedCards.some(card => card.row === row && card.col === col);
  };

  const isCardMatched = (row, col) => {
    return matchedPairs.some(card=> card.row === row && card.col === col);
  };

  const getCardState = (row, col) => {
    if (isCardMatched(row, col)) return 'matched';
    if (isCardFlipped(row, col) && flippedCards.length === 2 && flippedCards[0].value !== flippedCards[1].value) {
      return 'mismatch';
    }
    if (isCardFlipped(row, col)) return 'flipped';
    return 'hidden';
  };

  const startGame = () => {
    setShowInstructions(false);
  };

  const resetGame = () => {
    window.location.reload();
  };

  const saveScore = async () => {
    const username = prompt('Enter your username (3-20 alphanumeric characters):');
    if (!username) return;
    
    const usernameRegex = /^[a-zA-Z0-9]{3,20}$/;
    if (!usernameRegex.test(username)) {
      alert('Username must be 3-20 alphanumeric characters');
      return;
    }
    
    try {
      const response = await fetch('http://localhost:3001/api/save-score', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username,
          game: 'Memory Game',
          score,
        }),
      });
      
      const data = await response.json();
      if (response.ok) {
        alert('Score saved successfully!');
      } else {
        alert(data.error || 'Failed to save score');
      }
    } catch (error) {
      console.error('Error saving score:', error);
      alert('Error saving score. Please try again.');
    }
  };

  if (!gameData) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className={`memory-game-container ${theme}`}>
      <nav className="navbar">
        <ul>
          <li><Link to="/">Home</Link></li>
          <li><Link to="/country-guesser">Country Game</Link></li>
          <li><Link to="/math-game">Math Game</Link></li>
          <li><Link to="/schulte-game">Schulte Game</Link></li>
        </ul>
      </nav>

      <div className="game-header">
        <div className="game-info">
          <div className="timer">Time: {timer}s</div>
          <div className="score">Score: {score}</div>
        </div>
        <button className="theme-toggle" onClick={toggleTheme}>
          {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
        </button>
      </div>

      {showInstructions && (
        <div className="overlay">
          <div className="instructions">
            <h2>Memory Game Instructions</h2>
            <p>Flip cards to find matching pairs. Match two cards with the same letter to keep them open.</p>
            <p>If the cards don't match, they'll flip back after a short delay.</p>
            <p>You have 1 minute to complete the game. Score starts at 100: +20 for matches, -10 for mismatches.</p>
            <button onClick={startGame}>Play</button>
          </div>
        </div>
      )}

      {gameWon && (
        <div className="overlay">
          <div className="win-screen">
            <h2>You Win!</h2>
            <p>Congratulations! You've matched all the pairs.</p>
            <p>Your final score: {score}</p>
            <div className="win-buttons">
              <button onClick={resetGame}>Play Again</button>
              <button onClick={saveScore}>Save Score</button>
            </div>
          </div>
        </div>
      )}

      {gameLost && (
        <div className="overlay">
          <div className="lose-screen">
            <h2>You Lost!</h2>
            <p>{timer <= 0 ? 'Time ran out!' : 'Score reached zero!'}</p>
            <p>Final score: {score}</p>
            <button onClick={resetGame}>Try Again</button>
          </div>
        </div>
      )}

      <div className={`game-content ${showInstructions || gameWon || gameLost ? 'blurred' : ''}`}>
        <h1>Memory Game</h1>
        <div 
          className="card-grid" 
          style={{ 
            gridTemplateColumns: `repeat(${gameData.width}, 1fr)`,
            gridTemplateRows: `repeat(${gameData.height}, 1fr)`
          }}
        >
          {gameData.grid.map((row, rowIndex) => 
            row.map((value, colIndex) => (
              <div 
                key={`${rowIndex}-${colIndex}`}
                className={`card ${getCardState(rowIndex, colIndex)}`}
                onClick={() => handleCardClick(rowIndex, colIndex)}
              >
                <div className="card-inner">
                  <div className="card-front">?</div>
                  <div className="card-back">{value}</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default MemoryGame;