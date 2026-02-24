import React from 'react';
import { 
  Gamepad2, 
  Keyboard, 
  Zap, 
  Shield, 
  Target,
  Move,
  Space
} from 'lucide-react';

const Sidebar: React.FC = () => {
  return (
    <div className="hidden lg:flex flex-col gap-6 w-80 h-full p-6 glass-dark border-l border-white/10 overflow-y-auto">
      <div>
        <h3 className="text-indigo-400 font-bold flex items-center gap-2 mb-4">
          <Gamepad2 size={18} />
          操作指南
        </h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between bg-white/5 p-3 rounded-xl border border-white/5">
            <span className="text-sm text-gray-400 flex items-center gap-2">
              <Move size={14} /> 移动
            </span>
            <span className="text-xs font-mono bg-white/10 px-2 py-1 rounded">WASD / 方向键</span>
          </div>
          <div className="flex items-center justify-between bg-white/5 p-3 rounded-xl border border-white/5">
            <span className="text-sm text-gray-400 flex items-center gap-2">
              <Space size={14} /> 射击
            </span>
            <span className="text-xs font-mono bg-white/10 px-2 py-1 rounded">空格键</span>
          </div>
          <div className="flex items-center justify-between bg-white/5 p-3 rounded-xl border border-white/5">
            <span className="text-sm text-gray-400">暂停</span>
            <span className="text-xs font-mono bg-white/10 px-2 py-1 rounded">P</span>
          </div>
          <div className="flex items-center justify-between bg-white/5 p-3 rounded-xl border border-white/5">
            <span className="text-sm text-indigo-400 font-bold">大招 (Ultimate)</span>
            <span className="text-xs font-mono bg-yellow-500/20 text-yellow-400 px-2 py-1 rounded border border-yellow-500/30">F / Shift</span>
          </div>
        </div>
      </div>

      <div className="h-px bg-white/10" />

      <div>
        <h3 className="text-indigo-400 font-bold flex items-center gap-2 mb-4">
          <Zap size={18} />
          战术道具
        </h3>
        <div className="space-y-4">
          <div className="flex gap-3">
            <div className="w-10 h-10 shrink-0 bg-emerald-500/20 border border-emerald-500/40 rounded-lg flex items-center justify-center text-emerald-400 font-bold">
              T
            </div>
            <div>
              <div className="text-sm font-semibold text-emerald-400">三向子弹</div>
              <p className="text-xs text-gray-500">大幅增强火力覆盖范围，持续10秒。</p>
            </div>
          </div>
          <div className="flex gap-3">
            <div className="w-10 h-10 shrink-0 bg-cyan-500/20 border border-cyan-500/40 rounded-lg flex items-center justify-center text-cyan-400 font-bold">
              S
            </div>
            <div>
              <div className="text-sm font-semibold text-cyan-400">能量护盾</div>
              <p className="text-xs text-gray-500">抵挡一次致命伤害，拾取即生效。</p>
            </div>
          </div>
        </div>
      </div>

      <div className="h-px bg-white/10" />

      <div>
        <h3 className="text-indigo-400 font-bold flex items-center gap-2 mb-4">
          <Target size={18} />
          敌机情报
        </h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-400">基础型 (Basic)</span>
            <span className="text-indigo-400">100 pts</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-400">快速型 (Fast)</span>
            <span className="text-amber-400">150 pts</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-400">重型 (Heavy)</span>
            <span className="text-red-400">400 pts</span>
          </div>
        </div>
      </div>
      
      <div className="mt-auto pt-6 text-center">
        <p className="text-[10px] text-gray-600 uppercase tracking-widest">
          Space Command Center
        </p>
      </div>
    </div>
  );
};

export default Sidebar;
