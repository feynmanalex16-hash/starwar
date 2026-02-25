import React from 'react';
import { motion } from 'motion/react';
import { Rocket, Play, Info, Target, Zap, Shield, Crosshair } from 'lucide-react';
import { WeaponType } from '../../types';
import { WEAPON_CONFIGS } from '../../constants';

interface StartScreenProps {
  onStart: () => void;
  selectedWeapon: WeaponType;
  onWeaponSelect: (weapon: WeaponType) => void;
}

const StartScreen: React.FC<StartScreenProps> = ({ onStart, selectedWeapon, onWeaponSelect }) => {
  const weapons: WeaponType[] = ['BASIC', 'SHOTGUN', 'HOMING'];

  const StatBar = ({ label, value, color }: { label: string, value: number, color: string }) => (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between items-center text-[10px] uppercase tracking-tighter">
        <span className="text-gray-400">{label}</span>
        <span style={{ color }}>{value}%</span>
      </div>
      <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="h-full"
          style={{ backgroundColor: color }}
        />
      </div>
    </div>
  );

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="absolute inset-0 flex flex-col items-center justify-center z-20 p-6 overflow-y-auto"
    >
      <div className="glass-dark p-8 rounded-3xl flex flex-col items-center max-w-2xl w-full text-center my-auto">
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="mb-4 p-3 bg-indigo-600/20 rounded-full"
        >
          <Rocket className="w-12 h-12 text-indigo-400" />
        </motion.div>
        
        <h1 className="text-4xl font-black mb-1 text-glow tracking-tighter">
          星际先锋
        </h1>
        <p className="text-indigo-300/60 mb-6 font-mono text-xs uppercase tracking-widest">
          Star Pioneer v1.2
        </p>

        {/* Weapon Selection */}
        <div className="w-full mb-8">
          <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center justify-center gap-2">
            <Zap size={14} className="text-yellow-400" /> 选择初始武器
          </h2>
          
          <div className="grid grid-cols-3 gap-3 mb-6">
            {weapons.map((w) => {
              const config = WEAPON_CONFIGS[w];
              const isSelected = selectedWeapon === w;
              return (
                <button
                  key={w}
                  onClick={() => onWeaponSelect(w)}
                  className={`relative p-4 rounded-2xl border transition-all duration-300 flex flex-col items-center gap-2 ${
                    isSelected 
                      ? 'bg-white/10 border-white/40 shadow-[0_0_20px_rgba(255,255,255,0.1)]' 
                      : 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/20'
                  }`}
                >
                  <div className={`p-2 rounded-lg ${isSelected ? 'bg-white/10' : 'bg-transparent'}`}>
                    {w === 'BASIC' && <Crosshair size={20} style={{ color: config.color }} />}
                    {w === 'SHOTGUN' && <Zap size={20} style={{ color: config.color }} />}
                    {w === 'HOMING' && <Target size={20} style={{ color: config.color }} />}
                  </div>
                  <span className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-gray-400'}`}>
                    {config.name}
                  </span>
                  {isSelected && (
                    <motion.div 
                      layoutId="active-weapon"
                      className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-white rounded-full"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Weapon Details & Stats */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-5 text-left grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-bold mb-1" style={{ color: WEAPON_CONFIGS[selectedWeapon].color }}>
                {WEAPON_CONFIGS[selectedWeapon].name}
              </h3>
              <p className="text-xs text-gray-400 mb-4 leading-relaxed">
                {WEAPON_CONFIGS[selectedWeapon].description}
              </p>
              
              <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                <div className="flex items-center gap-2 mb-1">
                  <Zap size={12} className="text-yellow-400" />
                  <span className="text-[10px] font-bold text-yellow-400 uppercase">大招: {WEAPON_CONFIGS[selectedWeapon].ultimate}</span>
                </div>
                <p className="text-[10px] text-gray-500 italic">
                  {WEAPON_CONFIGS[selectedWeapon].ultimateDesc}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <StatBar label="威力" value={WEAPON_CONFIGS[selectedWeapon].stats.damage} color={WEAPON_CONFIGS[selectedWeapon].color} />
              <StatBar label="射程" value={WEAPON_CONFIGS[selectedWeapon].stats.range} color={WEAPON_CONFIGS[selectedWeapon].color} />
              <StatBar label="射速" value={WEAPON_CONFIGS[selectedWeapon].stats.speed} color={WEAPON_CONFIGS[selectedWeapon].color} />
              <StatBar label="上手难度" value={WEAPON_CONFIGS[selectedWeapon].stats.ease} color={WEAPON_CONFIGS[selectedWeapon].color} />
            </div>
          </div>
        </div>

        <button 
          onClick={onStart}
          className="btn-primary w-full flex items-center justify-center gap-2 text-lg py-4 shadow-[0_10px_30px_rgba(99,102,241,0.3)]"
        >
          <Play className="fill-current" />
          开始任务
        </button>
      </div>
    </motion.div>
  );
};

export default StartScreen;
