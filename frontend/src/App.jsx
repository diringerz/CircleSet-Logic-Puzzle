import React, { useState } from 'react';
import Nav from './components/Nav';
import HomePage from './components/HomePage';
import GamePage from './components/GamePage';
import RulesPage from './components/RulesPage';
import { GAME_MODE } from './constants';
import './App.css';

export default function App() {
  const [page, setPage]         = useState('home');
  const [gameMode, setGameMode] = useState(GAME_MODE.MAIN);

  function handleNavigate(dest, mode) {
    if (dest === 'game' && mode) setGameMode(mode);
    setPage(dest);
  }

  return (
    <div className="app-root">
      <Nav page={page} onNavigate={handleNavigate} />
      <main>
        {page === 'home'  && <HomePage onNavigate={handleNavigate} />}
        {page === 'game'  && <GamePage initialMode={gameMode} />}
        {page === 'rules' && <RulesPage />}
      </main>
    </div>
  );
}