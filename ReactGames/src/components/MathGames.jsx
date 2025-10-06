import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles.css'; // Import the same styles as CountryGuesser

const MathGame = () => {
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [feedback, setFeedback] = useState('');
  const [score, setScore] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [username, setUsername] = useState('');
  const [saveStatus, setSaveStatus] = useState(null);

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    const addition = await axios.get('https://shadify.yurace.pro/api/math/add');
    await delay(3000);
    const subtraction = await axios.get('https://shadify.yurace.pro/api/math/sub');
    await delay(3000);
    const multiplication = await axios.get('https://shadify.yurace.pro/api/math/mul');
    await delay(3000);
    const division = await axios.get('https://shadify.yurace.pro/api/math/div');
    await delay(3000);
    const quadratic = await axios.get('https://shadify.yurace.pro/api/math/quad');

    setQuestions([
      addition.data,
      subtraction.data,
      multiplication.data,
      division.data,
      quadratic.data,
    ]);
  };

  const handleAnswerSubmit = () => {
    const currentQuestion = questions[currentQuestionIndex];

    if (currentQuestionIndex === 4) {
      // Handle quadratic equation
      const [userX1, userX2] = userAnswer.split(',').map((x) => x.trim());
      const isNoSolution = currentQuestion.x1 === 'none' && currentQuestion.x2 === 'none';
      let isCorrect = false;

      if (isNoSolution && userAnswer.trim().toLowerCase() === 'none') {
        isCorrect = true;
      } else if (!isNoSolution) {
        const parsedX1 = parseFloat(userX1);
        const parsedX2 = parseFloat(userX2);
        isCorrect =
          !isNaN(parsedX1) &&
          !isNaN(parsedX2) &&
          parsedX1.toFixed(2) === parseFloat(currentQuestion.x1).toFixed(2) &&
          parsedX2.toFixed(2) === parseFloat(currentQuestion.x2).toFixed(2);
      }

      if (isCorrect) setScore(score + 1);
      setFeedback(
       isCorrect
          ? `Correct! The answers are ${currentQuestion.x1 === 'none' ? 'none' : `${currentQuestion.x1}, ${currentQuestion.x2}`}`
          : `Incorrect. The correct answers are ${currentQuestion.x1 === 'none' ? 'none' : `${currentQuestion.x1}, ${currentQuestion.x2}`}`
      );
    } else {
      // Handle other math questions
      const isCorrect = parseFloat(userAnswer) === currentQuestion.answer;
      if (isCorrect) setScore(score + 1);
      setFeedback(isCorrect ? `Correct! The answer is ${currentQuestion.answer}` : `Incorrect. The correct answer is ${currentQuestion.answer}`);
    }

    if (currentQuestionIndex < questions.length - 1) {
      // Wait 5 seconds, then clear feedback and move to the next question
      setTimeout(() => {
        setFeedback('');
        setUserAnswer('');
        setCurrentQuestionIndex(currentQuestionIndex + 1);
      }, 5000);
    } else {
      // End of game
      setTimeout(() => {
        setIsGameOver(true);
      }, 5000);
    }
  };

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
        body: JSON.stringify({ username, game: 'Math Game', score }),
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

  const handleInputChange = (e) => {
    setUserAnswer(e.target.value);
  };

  const currentQuestion = questions[currentQuestionIndex];

  if (!currentQuestion) return <div className="guesser-container">Loading...</div>;

  return (
    <div className="guesser-container">
      <nav className="nav-bar">
        <a href="/" className="nav-link">Home</a>
        <a href="/country-guesser" className="nav-link">Country Game</a>
        <a href="/math-game" className="nav-link">Math Game</a>
      </nav>
      <div className="score-display">Score: {score}/{currentQuestionIndex}</div>
      {isGameOver ? (
        <div className="blur-background">
          <div className={`score-overlay ${isGameOver ? 'show' : ''}`}>
            <h2 className="score-text">Score</h2>
            <p className="final-score-display">{score}/5</p>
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
        <div className="math-game-content">
          {currentQuestionIndex < 4 ? (
            <>
              <p className="math-question">{currentQuestion.expression}</p>
              <input
                type="number"
                value={userAnswer}
                onChange={handleInputChange}
                className="math-input"
              />
              <button onClick={handleAnswerSubmit} className="guesser-btn">Submit</button>
              {feedback && <p className="guesser-feedback" style={{ color: feedback.includes('Correct') ? 'green' : 'red' }}>{feedback}</p>}
            </>
          ) : (
            <>
              <p className="math-question">{currentQuestion.equation.replace(/\^2/g, '²')}</p>
              <div className="hint-section">
                <p>Hint: Use the quadratic formula: x = (-b ± √(b² - 4ac)) / (2a)</p>
              </div>
              <input
                type="text"
                value={userAnswer}
                onChange={handleInputChange}
                placeholder="Enter x1,x2 or 'none'"
                className="math-input"
              />
              <button onClick={handleAnswerSubmit} className="guesser-btn">Submit</button>
              {feedback && <p className="guesser-feedback" style={{ color: feedback.includes('Correct') ? 'green' : 'red' }}>{feedback}</p>}
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default MathGame;