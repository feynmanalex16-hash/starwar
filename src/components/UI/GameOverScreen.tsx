import React from 'react';
import { motion } from 'motion/react';
import { RefreshCw, Trophy, Star } from 'lucide-react';
import { Achievement } from '../../types';

interface GameOverScreenProps {
  score: number;
  level: number;
  achievements: Achievement[];
  onRestart: () => void;
}

const GameOverScreen: React.FC<GameOverScreenProps> = ({ score, level, achievements, onRestart }) => {
  const unlockedAchievements = achievements.filter(a => a.unlocked);

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="absolute inset-0 flex flex-col items-center justify-center z-40 p-6 bg-black/80"
    >
      <div className="glass-dark p-10 rounded-3xl flex flex-col items-center max-w-md w-full">
        <div className="mb-6 p-4 bg-red-600/20 rounded-full">
          <Trophy className="w-12 h-12 text-red-400" />
        </div>
        
        <h2 className="text-4xl font-black mb-2 text-red-500 text-glow">任务失败</h2>
        <p className="text-gray-400 mb-8">你的战机已被摧毁</p>

        <div className="grid grid-cols-2 gap-4 w-full mb-8">
          <div className="bg-white/5 p-4 rounded-2xl border border-white/10 text-center">
            <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">最终得分</div>
            <div className="text-2xl font-mono font-bold text-indigo-400">{score.toLocaleString()}</div>
          </div>
          <div className="bg-white/5 p-4 rounded-2xl border border-white/10 text-center">
            <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">到达关卡</div>
            <div className="text-2xl font-mono font-bold text-indigo-400">{level}</div>
          </div>
        </div>

        {unlockedAchievements.length > 0 && (
          <div className="w-full mb-8">
            <h3 className="text-sm font-semibold text-gray-400 mb-3 flex items-center gap-2">
              <Star size={14} className="text-yellow-500" />
              获得的成就 ({unlockedAchievements.length})
            </h3>
            <div className="flex flex-wrap gap-2 justify-center">
              {unlockedAchievements.map(a => (
                <div key={a.id} className="px-3 py-1 bg-indigo-600/20 border border-indigo-500/30 rounded-full text-xs text-indigo-300">
                  {a.title}
                </div>
              ))}
            </div>
          </div>
        )}

        <button 
          onClick={onRestart}
          className="btn-primary w-full flex items-center justify-center gap-2 py-4 text-lg"
        >
          <RefreshCw size={20} />
          重新开始
        </button>
      </div>
    </motion.div>
  );
};

export default GameOverScreen;
