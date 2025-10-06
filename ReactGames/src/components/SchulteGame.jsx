import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Confetti from 'react-confetti';
import './SchulteGame.css';

const SchulteGame = () => {
  const [grid, setGrid] = useState([]);
  const [clickedNumbers, setClickedNumbers] = useState([]);
  const [gameStarted, setGameStarted] = useState(false);
  const [incorrectNumber, setIncorrectNumber] = useState(null);
  const [gameCompleted, setGameCompleted] = useState(false);
  const [baseTime, setBaseTime] = useState(60);
  const [timeLeft, setTimeLeft] = useState(60);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [username, setUsername] = useState('');
  const [showCompletionMessage, setShowCompletionMessage] = useState(false);

  // Fetches the grid data from the API
  const fetchGrid = async () => {
    const response = await fetch('https://shadify.yurace.pro/api/schulte/generator');
    const data = await response.json();
    setGrid(data.grid);
  };

  // Handles starting the game
  const startGame = (reset = false) => {
    fetchGrid();
    setGameStarted(true);
    setClickedNumbers([]);
    setIncorrectNumber(null);
    setGameCompleted(false);
    setGameOver(false);
    setShowCompletionMessage(false);
    if (reset) {
      setBaseTime(60);
      setTimeLeft(60);
      setScore(0);
    } else {
      setTimeLeft(baseTime);
    }
  };

  // Helper function to start new game
  const startGameWithTime = (time) => {
    fetchGrid();
    setGameStarted(true);
    setClickedNumbers([]);
    setIncorrectNumber(null);
    setGameCompleted(false);
    setGameOver(false);
    setShowCompletionMessage(false);
    setTimeLeft(time);
  };
  

  // Handles number click events
  const handleNumberClick = (number) => {
    if (gameCompleted || gameOver) return;
    const nextNumber = clickedNumbers.length + 1;
    if (number === nextNumber) {
      setClickedNumbers([...clickedNumbers, number]);
      setIncorrectNumber(null);
      if (number === 25) {
        setGameCompleted(true);
        setScore(prev => prev + 100);
        setShowCompletionMessage(true);
        setTimeout(() => {
            setBaseTime(prev => {
              const newBaseTime = prev - 10;
              startGameWithTime(newBaseTime);
              return newBaseTime;
            });
          }, 2000);
          
      }
    } else {
      setIncorrectNumber(number);
    }
  };

  // Formats time for display
  const formatTime = () => {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    return `${minutes}:${seconds < 10 ? '0' + seconds : seconds}`;
  };

  // Manages the timer countdown
  useEffect(() => {
    if (gameStarted && !gameCompleted && timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    } else if (timeLeft === 0) {
      setGameOver(true);
    }
  }, [gameStarted, gameCompleted, timeLeft]);

  // Saves score to database
  const saveScore = async () => {
    if (!username.match(/^[a-zA-Z0-9]{3,20}$/)) {
      alert('Username must be 3-20 alphanumeric characters');
      return;
    }
    try {
      await fetch('http://localhost:3001/api/save-score', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username,
          game: 'Schulte Game',
          score
        })
      });
      startGame(true);
    } catch (error) {
      console.error('Error saving score:', error);
    }
  };

  return (
    <div className="schulte-game">
      <nav className="navbar">
        <div className="score">Score: {score}</div>
        <Link to="/">Home</Link>
        <Link to="/country-guesser">Country Guesser</Link>
        <Link to="/math-game">Math Game</Link>
        <Link to="/scores">Scores</Link>
        {gameStarted && <div className="timer">Time: {formatTime()}</div>}
      </nav>

      {!gameStarted && (
        <div className="start-container">
          <h1>Schulte Game</h1>
          <div className="how-to-play">
            <h2>How To Play</h2>
            <p>Click the numbers in order from 1 to 25 as quickly as possible.</p>
            <p>Each completed level reduces time by 10 seconds and adds 100 points.</p>
          </div>
          <button className="start-button" onClick={() => startGame(true)}>
            Start
          </button>
        </div>
      )}

      {gameStarted && grid.length > 0 && (
        <div className="grid">
          {grid.map((row, rowIndex) =>
            row.map((number, colIndex) => (
              <div
                key={`${rowIndex}-${colIndex}`}
                className={`grid-box 
                  ${clickedNumbers.includes(number) ? 'correct' : ''} 
                  ${incorrectNumber === number ? 'incorrect' : ''} 
                  ${gameCompleted ? 'completed' : ''}`}
                onClick={() => handleNumberClick(number)}
              >
                {number}
              </div>
            ))
          )}
        </div>
      )}

      {showCompletionMessage && (
        <>
          <Confetti />
          <div className="game-over">
            <div className="game-over-content">
              <h2>Level Complete!</h2>
              <p>Starting next level in 2 seconds...</p>
            </div>
          </div>
        </>
      )}

      {gameOver && (
        <div className="game-over">
          <div className="game-over-content">
            <h2>Game Over!</h2>
            <p>Your final score: {score}</p>
            <input
              type="text"
              placeholder="Enter username (3-20 alphanumeric)"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="username-input"
            />
            <button className="start-button" onClick={saveScore}>
              Save Score & Play Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SchulteGame;