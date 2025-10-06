import { useNavigate } from 'react-router-dom';
import '../styles.css';

function Home() {
  const navigate = useNavigate();

  return (
    <div className="home-container">
      <h1 className="home-title">Choose the game you want to play</h1>
      <div className="button-group">
      <button onClick={() => navigate('/country-guesser')} className="home-btn">Country Guesser</button>
      <button onClick={() => navigate('/math-game')} className="home-btn">Math Game</button>
      <button onClick={() => navigate('/schulte-game')} className="home-btn">Schulte Game</button>
      </div>
    </div>
  );
}

export default Home;