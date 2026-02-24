import React from 'react';
import { motion } from 'motion/react';
import { Rocket, Play, Info } from 'lucide-react';

interface StartScreenProps {
  onStart: () => void;
}

const StartScreen: React.FC<StartScreenProps> = ({ onStart }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="absolute inset-0 flex flex-col items-center justify-center z-20 p-6"
    >
      <div className="glass-dark p-12 rounded-3xl flex flex-col items-center max-w-lg w-full text-center">
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="mb-6 p-4 bg-indigo-600/20 rounded-full"
        >
          <Rocket className="w-16 h-16 text-indigo-400" />
        </motion.div>
        
        <h1 className="text-5xl font-black mb-2 text-glow tracking-tighter">
          星际先锋
        </h1>
        <p className="text-indigo-300/60 mb-8 font-mono text-sm uppercase tracking-widest">
          Star Pioneer v1.1
        </p>

        <div className="space-y-4 w-full mb-8">
          <div className="flex items-start gap-3 text-left bg-white/5 p-4 rounded-xl border border-white/10">
            <Info className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
            <div className="text-sm text-gray-300">
              控制战机击毁来袭敌机。拾取道具增强火力或获得护盾。
            </div>
          </div>
        </div>

        <button 
          onClick={onStart}
          className="btn-primary w-full flex items-center justify-center gap-2 text-lg py-4"
        >
          <Play className="fill-current" />
          开始任务
        </button>
      </div>
    </motion.div>
  );
};

export default StartScreen;
