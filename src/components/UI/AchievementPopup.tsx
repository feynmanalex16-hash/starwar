import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Star } from 'lucide-react';
import { Achievement } from '../../types';

interface AchievementPopupProps {
  achievement: Achievement | null;
  onClose: () => void;
}

const AchievementPopup: React.FC<AchievementPopupProps> = ({ achievement, onClose }) => {
  useEffect(() => {
    if (achievement) {
      const timer = setTimeout(onClose, 4000);
      return () => clearTimeout(timer);
    }
  }, [achievement, onClose]);

  return (
    <AnimatePresence>
      {achievement && (
        <motion.div
          initial={{ x: 300, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 300, opacity: 0 }}
          className="fixed top-6 right-6 z-50 glass-dark p-4 rounded-2xl border-l-4 border-l-yellow-500 flex items-center gap-4 shadow-2xl min-w-[280px]"
        >
          <div className="w-12 h-12 bg-yellow-500/20 rounded-xl flex items-center justify-center text-yellow-500">
            <Trophy size={24} />
          </div>
          <div>
            <div className="text-xs font-mono text-yellow-500 uppercase tracking-widest mb-0.5">成就解锁</div>
            <div className="text-sm font-bold text-white">{achievement.title}</div>
            <div className="text-xs text-gray-400">{achievement.description}</div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AchievementPopup;
