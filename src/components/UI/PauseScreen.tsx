import React from 'react';
import { motion } from 'motion/react';
import { Play, LogOut } from 'lucide-react';

interface PauseScreenProps {
  onContinue: () => void;
  onExit: () => void;
}

const PauseScreen: React.FC<PauseScreenProps> = ({ onContinue, onExit }) => {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="absolute inset-0 flex flex-col items-center justify-center z-30 bg-black/60 backdrop-blur-sm"
    >
      <div className="glass p-10 rounded-3xl flex flex-col items-center max-w-xs w-full">
        <h2 className="text-3xl font-bold mb-8 text-glow">游戏暂停</h2>
        
        <div className="space-y-4 w-full">
          <button 
            onClick={onContinue}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            <Play className="fill-current" />
            继续游戏
          </button>
          
          <button 
            onClick={onExit}
            className="w-full py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-all flex items-center justify-center gap-2"
          >
            <LogOut size={20} />
            退出
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default PauseScreen;
