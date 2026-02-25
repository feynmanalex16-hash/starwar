export const GAME_WIDTH = 800;
export const GAME_HEIGHT = 900;

export const PLAYER_SPEED = 6;
export const PLAYER_WIDTH = 50;
export const PLAYER_HEIGHT = 50;
export const PLAYER_MAX_HP = 3;

export const BULLET_SPEED = 10;
export const BULLET_WIDTH = 4;
export const BULLET_HEIGHT = 15;

export const ENEMY_CONFIGS = {
  BASIC: {
    speed: 2,
    hp: 1,
    score: 100,
    width: 40,
    height: 40,
    color: '#6366f1',
    glow: 'rgba(99, 102, 241, 0.6)'
  },
  FAST: {
    speed: 4.5,
    hp: 1,
    score: 150,
    width: 30,
    height: 30,
    color: '#f59e0b',
    glow: 'rgba(245, 158, 11, 0.6)'
  },
  HEAVY: {
    speed: 1.2,
    hp: 4,
    score: 400,
    width: 60,
    height: 60,
    color: '#ef4444',
    glow: 'rgba(239, 68, 68, 0.6)'
  }
};

export const POWERUP_CONFIGS = {
  TRIPLE_SHOT: {
    color: '#10b981',
    duration: 10000 // 10 seconds
  },
  SHIELD: {
    color: '#06b6d4',
    duration: 0 // Instant/one-time use
  },
  SHOTGUN: {
    color: '#ec4899',
    duration: 8000 // 8 seconds
  },
  HOMING: {
    color: '#8b5cf6',
    duration: 8000 // 8 seconds
  }
};

export const WEAPON_CONFIGS = {
  BASIC: {
    name: '标准激光',
    description: '平衡型武器，适合各种场合。',
    ultimate: '毁灭光束',
    ultimateDesc: '发射一道巨大的持续光束，摧毁路径上的一切。',
    stats: { damage: 60, range: 100, speed: 80, ease: 90 },
    color: '#6366f1'
  },
  SHOTGUN: {
    name: '散射重炮',
    description: '近距离爆发极高，但射程有限。',
    ultimate: '超新星爆发',
    ultimateDesc: '向全方位发射大量高威力弹药，清空周围敌人。',
    stats: { damage: 100, range: 30, speed: 50, ease: 60 },
    color: '#ec4899'
  },
  HOMING: {
    name: '追踪导弹',
    description: '自动锁定敌人，无需精准瞄准。',
    ultimate: '导弹风暴',
    ultimateDesc: '释放数十枚高速追踪导弹，自动清理全屏目标。',
    stats: { damage: 40, range: 90, speed: 60, ease: 100 },
    color: '#8b5cf6'
  }
};

export const ACHIEVEMENTS_DATA = [
  { id: 'first_blood', title: '第一滴血', description: '击毁第一架敌机', icon: 'Target' },
  { id: 'survivor', title: '生存者', description: '在单局游戏中生存超过60秒', icon: 'Shield' },
  { id: 'ace', title: '王牌飞行员', description: '单局分数超过10000分', icon: 'Trophy' },
  { id: 'power_hungry', title: '能量狂人', description: '拾取5个道具', icon: 'Zap' },
  { id: 'unstoppable', title: '势不可挡', description: '达到第5关', icon: 'Flame' }
];
