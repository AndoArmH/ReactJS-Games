import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from '../components/Home';
import CountryGuesser from '../components/CountryGuesser';
import MathGame from '../components/MathGames';
import SchulteGame from '../components/SchulteGame';
import Scores from '../components/Scores';
import App from '../components/MemoryGame';

function Router() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/country-guesser" element={<CountryGuesser />} />
        <Route path="/math-game" element={<MathGame />} />
        <Route path="/schulte-game" element={<SchulteGame />} />
        <Route path="/scores" element={<Scores />} />
        <Route path="/MemoryGame" element={<App />} />
      </Routes>
    </BrowserRouter>
  );
}

export default Router;