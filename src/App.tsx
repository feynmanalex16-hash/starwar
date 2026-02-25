import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Shield, Zap, Pause } from 'lucide-react';
import GameCanvas from './components/GameCanvas';
import StartScreen from './components/UI/StartScreen';
import PauseScreen from './components/UI/PauseScreen';
import GameOverScreen from './components/UI/GameOverScreen';
import Sidebar from './components/UI/Sidebar';
import AchievementPopup from './components/UI/AchievementPopup';
import { GameState, Achievement, WeaponType } from './types';
import { ACHIEVEMENTS_DATA, PLAYER_MAX_HP, WEAPON_CONFIGS } from './constants';
import { soundService } from './services/soundService';

export default function App() {
  const [gameState, setGameState] = useState<GameState>('START');
  const [selectedWeapon, setSelectedWeapon] = useState<WeaponType>('BASIC');
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [hp, setHp] = useState(PLAYER_MAX_HP);
  const [energy, setEnergy] = useState(0);
  const [maxEnergy, setMaxEnergy] = useState(100);
  const [achievements, setAchievements] = useState<Achievement[]>(
    ACHIEVEMENTS_DATA.map(a => ({ ...a, unlocked: false }))
  );
  const [activeAchievement, setActiveAchievement] = useState<Achievement | null>(null);

  const handleStart = () => {
    setScore(0);
    setLevel(1);
    setHp(PLAYER_MAX_HP);
    setGameState('PLAYING');
    soundService.playBGM();
  };

  const handlePause = useCallback(() => {
    if (gameState === 'PLAYING') {
      setGameState('PAUSED');
      soundService.pauseBGM();
    } else if (gameState === 'PAUSED') {
      setGameState('PLAYING');
      soundService.resumeBGM();
    }
  }, [gameState]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyP') handlePause();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handlePause]);

  const handleGameOver = (finalScore: number, finalLevel: number) => {
    setScore(finalScore);
    setLevel(finalLevel);
    setGameState('GAMEOVER');
    soundService.stopBGM();
  };

  const unlockAchievement = (id: string) => {
    setAchievements(prev => {
      const index = prev.findIndex(a => a.id === id);
      if (index !== -1 && !prev[index].unlocked) {
        const newAchievements = [...prev];
        newAchievements[index] = { ...newAchievements[index], unlocked: true };
        setActiveAchievement(newAchievements[index]);
        return newAchievements;
      }
      return prev;
    });
  };

  return (
    <div className="relative w-full h-screen bg-black flex overflow-hidden">
      {/* Background Starfield (CSS only for start/end screens) */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-30">
        <div className="stars-container"></div>
      </div>

      {/* Main Game Area */}
      <main className="flex-1 relative flex flex-col h-full">
        {/* HUD */}
        <AnimatePresence>
          {gameState !== 'START' && (
            <motion.header 
              initial={{ y: -100 }}
              animate={{ y: 0 }}
              exit={{ y: -100 }}
              className="absolute top-0 left-0 right-0 z-10 p-6 flex items-center justify-between"
            >
              <div className="flex items-center gap-6">
                {/* HP */}
                <div className="glass px-4 py-2 rounded-2xl flex items-center gap-3">
                  <div className="flex gap-1">
                    {[...Array(PLAYER_MAX_HP)].map((_, i) => (
                      <Heart 
                        key={i} 
                        size={18} 
                        className={i < hp ? "fill-red-500 text-red-500" : "text-white/20"} 
                      />
                    ))}
                  </div>
                </div>

                {/* Level */}
                <div className="glass px-4 py-2 rounded-2xl flex items-center gap-2">
                  <span className="text-[10px] text-gray-400 uppercase tracking-widest">Level</span>
                  <span className="font-mono font-bold text-indigo-400">{level}</span>
                </div>

                {/* Energy Bar */}
                <div className="glass px-4 py-2 rounded-2xl flex flex-col gap-1 min-w-[120px]">
                  <div className="flex justify-between items-center">
                    <span className="text-[8px] text-gray-400 uppercase tracking-widest">{WEAPON_CONFIGS[selectedWeapon].ultimate}</span>
                    <span className={`text-[8px] font-bold ${energy >= maxEnergy ? 'text-yellow-400 animate-pulse' : 'text-gray-500'}`}>
                      {energy >= maxEnergy ? 'READY (F)' : `${Math.floor((energy / maxEnergy) * 100)}%`}
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                    <motion.div 
                      className={`h-full ${energy >= maxEnergy ? 'bg-yellow-400 shadow-[0_0_10px_rgba(250,204,21,0.5)]' : 'bg-indigo-500'}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${(energy / maxEnergy) * 100}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Score */}
              <div className="absolute left-1/2 -translate-x-1/2 glass px-8 py-2 rounded-2xl min-w-[160px] text-center">
                <div className="text-[10px] text-gray-400 uppercase tracking-widest mb-0.5">Score</div>
                <div className="text-2xl font-mono font-black text-glow">{score.toLocaleString()}</div>
              </div>

              {/* Pause Button */}
              <button 
                onClick={handlePause}
                className="glass p-3 rounded-2xl hover:bg-white/20 transition-colors"
              >
                <Pause size={20} />
              </button>
            </motion.header>
          )}
        </AnimatePresence>

        {/* Canvas Container */}
        <div className="flex-1 w-full h-full flex items-center justify-center bg-zinc-950">
          <GameCanvas 
            gameState={gameState}
            initialWeapon={selectedWeapon}
            onGameOver={handleGameOver}
            onScoreUpdate={setScore}
            onLevelUpdate={setLevel}
            onAchievementUnlock={unlockAchievement}
            onHpUpdate={setHp}
            onEnergyUpdate={(e, m) => {
              setEnergy(e);
              setMaxEnergy(m);
            }}
          />
        </div>

        {/* UI Overlays */}
        <AnimatePresence>
          {gameState === 'START' && (
            <StartScreen 
              onStart={handleStart} 
              selectedWeapon={selectedWeapon}
              onWeaponSelect={setSelectedWeapon}
            />
          )}
          {gameState === 'PAUSED' && (
            <PauseScreen 
              onContinue={() => {
                setGameState('PLAYING');
                soundService.resumeBGM();
              }} 
              onExit={() => {
                setGameState('START');
                soundService.stopBGM();
              }} 
            />
          )}
          {gameState === 'GAMEOVER' && (
            <GameOverScreen 
              score={score} 
              level={level} 
              achievements={achievements} 
              onRestart={handleStart} 
            />
          )}
        </AnimatePresence>

        {/* Achievement Popup */}
        <AchievementPopup 
          achievement={activeAchievement} 
          onClose={() => setActiveAchievement(null)} 
        />
        
        {/* Scanline Effect */}
        <div className="scanline"></div>
      </main>

      {/* Sidebar */}
      <Sidebar />
    </div>
  );
}
