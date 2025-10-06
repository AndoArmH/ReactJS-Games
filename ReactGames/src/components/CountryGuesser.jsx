import React, { useState, useEffect } from 'react';
import '../styles.css';

function CountryGuesser() {
  const [quizData, setQuizData] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(1);
  const [isGameOver, setIsGameOver] = useState(false);
  // New state for username input and save status
  const [username, setUsername] = useState('');
  const [saveStatus, setSaveStatus] = useState(null);

  useEffect(() => {
    fetchQuizData();
  }, []);

  const fetchQuizData = async () => {
    try {
      const response = await fetch('https://shadify.yurace.pro/api/countries/country-quiz');
      const data = await response.json();
      setQuizData(data);
      setFeedback(null);
    } catch (error) {
      console.error('Error fetching quiz data:', error);
    }
  };

  const handleAnswerClick = (answer) => {
    if (quizData) {
      const isCorrect = answer === quizData.answer;
      setFeedback({
        text: isCorrect ? 'Correct' : `Incorrect, it is ${quizData.answer}`,
        color: isCorrect ? 'green' : 'red'
      });
      if (isCorrect) setScore(score + 1);
      setRound(round + 1);
      
      if (round >= 20) {
        setTimeout(() => setIsGameOver(true), 2000);
      } else {
        setTimeout(() => fetchQuizData(), 2000);
      }
    }
  };

  // Handle saving the score to the backend
  const handleSaveScore = async () => {
    const usernameRegex = /^[a-zA-Z0-9]{3,20}$/;
    if (!usernameRegex.test(username)) {
      setSaveStatus({ text: 'Username must be 3-20 alphanumeric characters', color: 'red' });
      return;
    }

    try {
      const response = await fetch('http://localhost:3001/api/save-score', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, game: 'Country Guesser', score })
      });
      const result = await response.json();
      if (response.ok) {
        setSaveStatus({ text: 'Score saved successfully!', color: 'green' });
      } else {
        setSaveStatus({ text: result.error || 'Failed to save score', color: 'red' });
      }
    } catch (error) {
      console.error('Error saving score:', error);
      setSaveStatus({ text: 'Error saving score', color: 'red' });
    }
  };

  if (!quizData) return <div className="guesser-container">Loading...</div>;

  return (
    <div className="guesser-container">
      {/* Navigation bar */}
      <nav className="nav-bar">
        <a href="/home" className="nav-link">Home</a>
        <a href="/country-game" className="nav-link">Country Game</a>
        <a href="/math-game" className="nav-link">Math Game</a>
      </nav>
      <div className="score-display">Score: {score}/{round - 1}</div>
      {isGameOver ? (
        <div className="blur-background">
          <div className={`score-overlay ${isGameOver ? 'show' : ''}`}>
            <h2 className="score-text">Score</h2>
            <p className="final-score-display">{score}/20</p>

            {/* Username input and save score button */}
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username (3-20 chars)"
              className="username-input"
              maxLength={20}
            />
            <button className="save-score-btn" onClick={handleSaveScore}>Save Score!</button>
            {saveStatus && <p style={{ color: saveStatus.color }}>{saveStatus.text}</p>}
            <button className="play-again-btn" onClick={() => window.location.reload()}>Play Again</button>
          </div>
        </div>
      ) : (
        <>
          {feedback && <p className="guesser-feedback" style={{ color: feedback.color }}>{feedback.text}</p>}
          <img src={quizData.flag} alt="Country flag" className="guesser-flag" />
          <div className="guesser-options">
            {quizData.variants.map((variant, index) => (
              <button key={index} onClick={() => handleAnswerClick(variant)} className="guesser-btn">{variant}</button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default CountryGuesser;