/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { initGame } from './game/main';
import { EventBus, EVENTS } from './shared/EventBus';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const gameRef = useRef<HTMLDivElement>(null);
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(30);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isLevelComplete, setIsLevelComplete] = useState(false);
  const targetScore = 5000;

  useEffect(() => {
    if (gameRef.current && !gameRef.current.hasChildNodes()) {
      const game = initGame('game-container');

      const handleScoreUpdate = (newScore: number) => {
        setScore(newScore);
      };

      const handleMovesUpdate = (newMoves: number) => {
        setMoves(newMoves);
      };

      const handleGameOver = () => {
        setIsGameOver(true);
      };

      const handleLevelComplete = () => {
        setIsLevelComplete(true);
      };

      EventBus.on(EVENTS.SCORE_UPDATED, handleScoreUpdate);
      EventBus.on(EVENTS.MOVES_UPDATED, handleMovesUpdate);
      EventBus.on(EVENTS.GAME_OVER, handleGameOver);
      EventBus.on(EVENTS.LEVEL_COMPLETE, handleLevelComplete);

      return () => {
        EventBus.off(EVENTS.SCORE_UPDATED, handleScoreUpdate);
        EventBus.off(EVENTS.MOVES_UPDATED, handleMovesUpdate);
        EventBus.off(EVENTS.GAME_OVER, handleGameOver);
        EventBus.off(EVENTS.LEVEL_COMPLETE, handleLevelComplete);
        game.destroy(true);
      };
    }
  }, []);

  const handleRestart = () => {
    window.location.reload();
  };

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden flex justify-center items-center">
      {/* Phaser Game Container */}
      <div id="game-container" ref={gameRef} className="w-full h-full max-w-[540px] max-h-[960px] aspect-[9/16] relative z-0" />

      {/* React UI Overlay */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none flex flex-col items-center max-w-[540px] mx-auto left-1/2 -translate-x-1/2">
        {/* Top HUD */}
        <div className="w-full p-4 flex justify-between items-start mt-4">
          <div className="bg-black/50 backdrop-blur-md rounded-2xl p-3 border border-white/10 pointer-events-auto flex flex-col min-w-[120px]">
            <p className="text-white/70 text-xs font-bold uppercase tracking-wider">Score</p>
            <div className="flex items-baseline gap-1">
              <p className="text-white text-2xl font-black font-mono">{score}</p>
              <p className="text-white/40 text-xs font-bold font-mono">/ {targetScore}</p>
            </div>
            <div className="w-full bg-white/10 h-1.5 mt-2 rounded-full overflow-hidden">
              <div 
                className="h-full bg-[#E8740C] transition-all duration-300" 
                style={{ width: `${Math.min(100, (score / targetScore) * 100)}%` }}
              />
            </div>
          </div>
          
          <div className="bg-black/50 backdrop-blur-md rounded-2xl p-3 border border-white/10 pointer-events-auto text-center min-w-[80px]">
            <p className="text-white/70 text-xs font-bold uppercase tracking-wider">Coups</p>
            <p className="text-[#E8740C] text-3xl font-black font-mono">{moves}</p>
          </div>
        </div>

        {/* Game Over / Level Complete Modal */}
        <AnimatePresence>
          {(isGameOver || isLevelComplete) && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="absolute inset-0 flex items-center justify-center bg-black/80 backdrop-blur-sm pointer-events-auto z-50"
            >
              <div className="bg-[#1A1A1A] border border-white/10 rounded-3xl p-8 flex flex-col items-center shadow-2xl max-w-sm w-full mx-4">
                <h2 className="text-4xl font-black text-white mb-2 uppercase tracking-tight">
                  {isLevelComplete ? 'Victoire !' : 'Terminé !'}
                </h2>
                <p className="text-white/70 mb-6 text-center">
                  {isLevelComplete ? 'Objectif atteint !' : 'Plus de coups disponibles.'}
                </p>
                
                <div className="bg-black/50 rounded-2xl p-6 w-full mb-8 text-center border border-white/5">
                  <p className="text-white/50 text-sm font-bold uppercase tracking-widest mb-1">Score Final</p>
                  <p className="text-5xl font-black text-[#E8740C] font-mono">{score}</p>
                </div>

                <button 
                  onClick={handleRestart}
                  className="w-full bg-white text-black font-bold text-lg py-4 rounded-xl hover:bg-gray-200 transition-colors active:scale-95"
                >
                  {isLevelComplete ? 'Niveau Suivant' : 'Rejouer'}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}





