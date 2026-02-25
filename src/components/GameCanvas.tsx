import React, { useEffect, useRef, useState } from 'react';
import { 
  GAME_WIDTH, 
  GAME_HEIGHT, 
  PLAYER_SPEED, 
  PLAYER_WIDTH, 
  PLAYER_HEIGHT, 
  PLAYER_MAX_HP,
  BULLET_SPEED,
  BULLET_WIDTH,
  BULLET_HEIGHT,
  ENEMY_CONFIGS,
  POWERUP_CONFIGS
} from '../constants';
import { 
  Player, 
  Bullet, 
  Enemy, 
  PowerUp, 
  Particle, 
  EnemyType, 
  PowerUpType,
  WeaponType,
  GameState
} from '../types';
import { soundService } from '../services/soundService';

interface GameCanvasProps {
  gameState: GameState;
  initialWeapon: WeaponType;
  onGameOver: (score: number, finalLevel: number) => void;
  onScoreUpdate: (score: number) => void;
  onLevelUpdate: (level: number) => void;
  onAchievementUnlock: (id: string) => void;
  onHpUpdate: (hp: number) => void;
  onEnergyUpdate: (energy: number, maxEnergy: number) => void;
}

const GameCanvas: React.FC<GameCanvasProps> = ({ 
  gameState, 
  initialWeapon,
  onGameOver, 
  onScoreUpdate, 
  onLevelUpdate,
  onAchievementUnlock,
  onHpUpdate,
  onEnergyUpdate
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(0);
  
  // Game state refs to avoid closure issues in the loop
  const playerRef = useRef<Player>({
    id: 'player',
    x: GAME_WIDTH / 2 - PLAYER_WIDTH / 2,
    y: GAME_HEIGHT - 100,
    width: PLAYER_WIDTH,
    height: PLAYER_HEIGHT,
    speed: PLAYER_SPEED,
    hp: PLAYER_MAX_HP,
    maxHp: PLAYER_MAX_HP,
    invulnerable: false,
    invulnerableTimer: 0,
    powerUp: 'NONE',
    powerUpTimer: 0,
    shield: false,
    energy: 0,
    maxEnergy: 100,
    isUsingUltimate: false,
    ultimateTimer: 0,
    weapon: initialWeapon
  });

  const bulletsRef = useRef<Bullet[]>([]);
  const enemiesRef = useRef<Enemy[]>([]);
  const powerUpsRef = useRef<PowerUp[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const starsRef = useRef<{x: number, y: number, size: number, speed: number}[]>([]);
  
  const scoreRef = useRef(0);
  const levelRef = useRef(1);
  const keysRef = useRef<Set<string>>(new Set());
  const lastShotTimeRef = useRef(0);
  const startTimeRef = useRef(Date.now());
  const powerUpsCollectedRef = useRef(0);
  const enemiesDestroyedRef = useRef(0);
  const wasEnergyMaxRef = useRef(false);

  // Initialize stars
  useEffect(() => {
    const stars = [];
    for (let i = 0; i < 100; i++) {
      stars.push({
        x: Math.random() * GAME_WIDTH,
        y: Math.random() * GAME_HEIGHT,
        size: Math.random() * 2,
        speed: Math.random() * 2 + 0.5
      });
    }
    starsRef.current = stars;
  }, []);

  // Reset game state when starting/restarting
  useEffect(() => {
    if (gameState === 'PLAYING') {
      playerRef.current = {
        ...playerRef.current,
        x: GAME_WIDTH / 2 - PLAYER_WIDTH / 2,
        y: GAME_HEIGHT - 100,
        hp: PLAYER_MAX_HP,
        invulnerable: false,
        invulnerableTimer: 0,
        powerUp: 'NONE',
        powerUpTimer: 0,
        shield: false,
        energy: 0,
        isUsingUltimate: false,
        ultimateTimer: 0,
        weapon: initialWeapon
      };
      bulletsRef.current = [];
      enemiesRef.current = [];
      powerUpsRef.current = [];
      particlesRef.current = [];
      scoreRef.current = 0;
      levelRef.current = 1;
      startTimeRef.current = Date.now();
      powerUpsCollectedRef.current = 0;
      enemiesDestroyedRef.current = 0;
      wasEnergyMaxRef.current = false;
      
      // Sync UI HP
      onHpUpdate(PLAYER_MAX_HP);
    }
  }, [gameState, onHpUpdate, initialWeapon]);

  // Input handling
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => keysRef.current.add(e.code);
    const handleKeyUp = (e: KeyboardEvent) => keysRef.current.delete(e.code);
    
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Touch handling
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleTouch = (e: TouchEvent) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const touch = e.touches[0];
      const x = (touch.clientX - rect.left) * (GAME_WIDTH / rect.width);
      // Move player towards touch x
      playerRef.current.x = x - PLAYER_WIDTH / 2;
      // Auto shoot is handled in loop if touch is active
      keysRef.current.add('Space');
    };

    const handleTouchEnd = () => {
      keysRef.current.delete('Space');
    };

    canvas.addEventListener('touchstart', handleTouch);
    canvas.addEventListener('touchmove', handleTouch);
    canvas.addEventListener('touchend', handleTouchEnd);

    return () => {
      canvas.removeEventListener('touchstart', handleTouch);
      canvas.removeEventListener('touchmove', handleTouch);
      canvas.removeEventListener('touchend', handleTouchEnd);
    };
  }, []);

  const spawnEnemy = () => {
    const types: EnemyType[] = ['BASIC', 'FAST', 'HEAVY'];
    const weights = [0.7, 0.2, 0.1];
    
    // Adjust weights based on level
    if (levelRef.current > 3) {
      weights[0] = 0.5;
      weights[1] = 0.3;
      weights[2] = 0.2;
    }
    
    let rand = Math.random();
    let type: EnemyType = 'BASIC';
    for (let i = 0; i < weights.length; i++) {
      if (rand < weights[i]) {
        type = types[i];
        break;
      }
      rand -= weights[i];
    }

    const config = ENEMY_CONFIGS[type];
    const enemy: Enemy = {
      id: Math.random().toString(36).substr(2, 9),
      x: Math.random() * (GAME_WIDTH - config.width),
      y: -config.height,
      width: config.width,
      height: config.height,
      speed: config.speed + (levelRef.current * 0.2),
      type,
      hp: config.hp + Math.floor(levelRef.current / 4),
      maxHp: config.hp + Math.floor(levelRef.current / 4),
      scoreValue: config.score,
      color: config.color,
      glowColor: config.glow
    };
    enemiesRef.current.push(enemy);
  };

  const spawnPowerUp = (x: number, y: number) => {
    if (Math.random() > 0.15) return; // 15% chance
    
    // Base power-ups that are always available
    let types: PowerUpType[] = ['SHIELD'];
    
    // Weapon-specific upgrades
    if (initialWeapon === 'BASIC') {
      types.push('TRIPLE_SHOT');
    } else if (initialWeapon === 'SHOTGUN') {
      types.push('SHOTGUN');
    } else if (initialWeapon === 'HOMING') {
      types.push('HOMING');
    }
    
    const type = types[Math.floor(Math.random() * types.length)];
    const config = POWERUP_CONFIGS[type];
    
    const powerUp: PowerUp = {
      id: Math.random().toString(36).substr(2, 9),
      x,
      y,
      width: 30,
      height: 30,
      speed: 2,
      type,
      color: config.color
    };
    powerUpsRef.current.push(powerUp);
  };

  const createExplosion = (x: number, y: number, color: string, count = 15) => {
    for (let i = 0; i < count; i++) {
      particlesRef.current.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 8,
        vy: (Math.random() - 0.5) * 8,
        life: 1,
        maxLife: 1,
        color,
        size: Math.random() * 4 + 2
      });
    }
  };

  const update = (dt: number) => {
    if (gameState !== 'PLAYING') return;

    // 1. Move Player
    const p = playerRef.current;
    if (keysRef.current.has('ArrowLeft') || keysRef.current.has('KeyA')) p.x -= p.speed;
    if (keysRef.current.has('ArrowRight') || keysRef.current.has('KeyD')) p.x += p.speed;
    if (keysRef.current.has('ArrowUp') || keysRef.current.has('KeyW')) p.y -= p.speed;
    if (keysRef.current.has('ArrowDown') || keysRef.current.has('KeyS')) p.y += p.speed;

    // Constrain player
    p.x = Math.max(0, Math.min(GAME_WIDTH - p.width, p.x));
    p.y = Math.max(0, Math.min(GAME_HEIGHT - p.height, p.y));

    // 2. Shooting & Ultimate
    const now = Date.now();
    
    // Ultimate Trigger
    if ((keysRef.current.has('KeyF') || keysRef.current.has('ShiftLeft')) && p.energy >= p.maxEnergy && !p.isUsingUltimate) {
      p.isUsingUltimate = true;
      p.energy = 0;
      wasEnergyMaxRef.current = false;
      soundService.playUltimateRelease();
      
      if (p.weapon === 'BASIC') {
        p.ultimateTimer = 5000; // 5 seconds beam
      } else if (p.weapon === 'SHOTGUN') {
        p.ultimateTimer = 1000; // Quick burst
        // Nova Blast: Fire dozens of heavy bullets in a circle
        const count = 36;
        for (let i = 0; i < count; i++) {
          const angle = (i / count) * Math.PI * 2;
          bulletsRef.current.push({
            id: Math.random().toString(),
            x: p.x + p.width / 2,
            y: p.y + p.height / 2,
            width: 12,
            height: 12,
            speed: 12,
            damage: 10,
            angle: angle,
            type: 'SHOTGUN',
            spawnX: p.x + p.width / 2,
            spawnY: p.y + p.height / 2
          });
        }
      } else if (p.weapon === 'HOMING') {
        p.ultimateTimer = 3000; // 3 seconds of swarm
      }
      
      onScoreUpdate(scoreRef.current);
    }

    if (p.isUsingUltimate) {
      p.ultimateTimer -= dt;
      
      if (p.weapon === 'BASIC') {
        const beamCenterX = p.x + p.width / 2;
        const beamHalfWidth = 40;
        enemiesRef.current.forEach(e => {
          if (e.y < p.y && e.x + e.width > beamCenterX - beamHalfWidth && e.x < beamCenterX + beamHalfWidth) {
            e.hp = 0;
            scoreRef.current += e.scoreValue;
            onScoreUpdate(scoreRef.current);
            createExplosion(e.x + e.width / 2, e.y + e.height / 2, e.color, 5);
            e.y = GAME_HEIGHT + 100;
          }
        });
      } else if (p.weapon === 'HOMING') {
        // Swarm: Rapidly fire homing missiles
        if (Math.floor(p.ultimateTimer / 100) % 2 === 0) {
          let nearestEnemy: Enemy | null = null;
          let minDist = Infinity;
          enemiesRef.current.forEach(e => {
            const dist = Math.hypot(e.x + e.width / 2 - (p.x + p.width / 2), e.y + e.height / 2 - p.y);
            if (dist < minDist) {
              minDist = dist;
              nearestEnemy = e;
            }
          });

          bulletsRef.current.push({
            id: Math.random().toString(),
            x: p.x + p.width / 2 + (Math.random() - 0.5) * 40,
            y: p.y + (Math.random() - 0.5) * 40,
            width: 8,
            height: 4,
            speed: 15,
            damage: 2,
            angle: Math.random() * Math.PI * 2,
            type: 'HOMING',
            spawnX: p.x + p.width / 2,
            spawnY: p.y,
            targetId: nearestEnemy ? (nearestEnemy as Enemy).id : undefined
          });
        }
      }
      
      if (p.ultimateTimer <= 0) p.isUsingUltimate = false;
    }

    if (keysRef.current.has('Space')) {
      let shotInterval = 250;
      if (p.weapon === 'HOMING' && p.powerUp === 'HOMING_UPGRADE') {
        shotInterval = 120; // Faster fire rate for upgraded homing
      }

      if (now - lastShotTimeRef.current > shotInterval) {
        const bulletDamage = 1;
        const bulletType = p.weapon;

        if (p.powerUp === 'TRIPLE_SHOT') {
          const angles = [-0.2, 0, 0.2];
          angles.forEach(angle => {
            bulletsRef.current.push({
              id: Math.random().toString(),
              x: p.x + p.width / 2 - BULLET_WIDTH / 2,
              y: p.y,
              width: BULLET_WIDTH,
              height: BULLET_HEIGHT,
              speed: BULLET_SPEED,
              damage: bulletDamage,
              angle: angle,
              type: bulletType,
              spawnX: p.x + p.width / 2,
              spawnY: p.y
            });
          });
        } else if (bulletType === 'SHOTGUN') {
          // Shotgun: 5 bullets (or 9 if upgraded)
          const count = p.powerUp === 'SHOTGUN_UPGRADE' ? 9 : 5;
          const spread = p.powerUp === 'SHOTGUN_UPGRADE' ? 1.0 : 0.6;
          for (let i = 0; i < count; i++) {
            const angle = (i / (count - 1) - 0.5) * spread;
            bulletsRef.current.push({
              id: Math.random().toString(),
              x: p.x + p.width / 2 - BULLET_WIDTH / 2,
              y: p.y,
              width: BULLET_WIDTH * 1.5,
              height: BULLET_HEIGHT * 0.8,
              speed: BULLET_SPEED * 0.8,
              damage: 2.5,
              angle: angle,
              type: 'SHOTGUN',
              range: 250,
              spawnX: p.x + p.width / 2,
              spawnY: p.y
            });
          }
        } else if (bulletType === 'HOMING') {
          // Homing
          let nearestEnemy: Enemy | null = null;
          let minDist = Infinity;
          enemiesRef.current.forEach(e => {
            const dist = Math.hypot(e.x + e.width / 2 - (p.x + p.width / 2), e.y + e.height / 2 - p.y);
            if (dist < minDist) {
              minDist = dist;
              nearestEnemy = e;
            }
          });

          bulletsRef.current.push({
            id: Math.random().toString(),
            x: p.x + p.width / 2 - BULLET_WIDTH / 2,
            y: p.y,
            width: BULLET_WIDTH * 2,
            height: BULLET_HEIGHT * 0.5,
            speed: BULLET_SPEED * 0.7,
            damage: 0.6,
            angle: 0,
            type: 'HOMING',
            spawnX: p.x + p.width / 2,
            spawnY: p.y,
            targetId: nearestEnemy ? (nearestEnemy as Enemy).id : undefined
          });
        } else {
          // Basic shot
          bulletsRef.current.push({
            id: Math.random().toString(),
            x: p.x + p.width / 2 - BULLET_WIDTH / 2,
            y: p.y,
            width: BULLET_WIDTH,
            height: BULLET_HEIGHT,
            speed: BULLET_SPEED,
            damage: bulletDamage,
            angle: 0,
            type: 'BASIC',
            spawnX: p.x + p.width / 2,
            spawnY: p.y
          });
        }
        soundService.playShoot();
        lastShotTimeRef.current = now;
      }
    }

    // 3. Update Timers
    if (p.invulnerable) {
      p.invulnerableTimer -= dt;
      if (p.invulnerableTimer <= 0) p.invulnerable = false;
    }
    if (p.powerUp !== 'NONE') {
      p.powerUpTimer -= dt;
      if (p.powerUpTimer <= 0) {
        p.powerUp = 'NONE';
        // If the powerup was a weapon change, it's handled by weapon field
      }
    }
    if (p.weapon !== initialWeapon && p.powerUp === 'NONE') {
      // If we have a weapon different from initial but no powerup active, check if we should reset
      if (p.powerUpTimer <= 0) {
        p.weapon = initialWeapon;
      }
    }

    // 4. Update Bullets
    bulletsRef.current.forEach(b => {
      if (b.type === 'HOMING' && b.targetId) {
        const target = enemiesRef.current.find(e => e.id === b.targetId);
        if (target) {
          const dx = target.x + target.width / 2 - (b.x + b.width / 2);
          const dy = target.y + target.height / 2 - (b.y + b.height / 2);
          const targetAngle = Math.atan2(dx, -dy);
          
          // Smoothly rotate towards target
          let angleDiff = targetAngle - b.angle;
          while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
          while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
          b.angle += angleDiff * 0.1;
        } else {
          // Target lost, find new one
          let nearestEnemy: Enemy | null = null;
          let minDist = Infinity;
          enemiesRef.current.forEach(e => {
            const dist = Math.hypot(e.x + e.width / 2 - b.x, e.y + e.height / 2 - b.y);
            if (dist < minDist) {
              minDist = dist;
              nearestEnemy = e;
            }
          });
          if (nearestEnemy) b.targetId = (nearestEnemy as Enemy).id;
        }
      }

      b.y -= b.speed * Math.cos(b.angle);
      b.x += b.speed * Math.sin(b.angle);
    });

    // Filter bullets by range and screen bounds
    bulletsRef.current = bulletsRef.current.filter(b => {
      const outOfBounds = b.y < -50 || b.y > GAME_HEIGHT + 50 || b.x < -50 || b.x > GAME_WIDTH + 50;
      if (outOfBounds) return false;
      
      if (b.range) {
        const dist = Math.hypot(b.x - b.spawnX, b.y - b.spawnY);
        if (dist > b.range) return false;
      }
      return true;
    });

    // 5. Update Enemies
    if (Math.random() < 0.015 + (levelRef.current * 0.003)) {
      spawnEnemy();
    }

    enemiesRef.current.forEach(e => {
      e.y += e.speed;

      // Enemy Firing Logic
      const now = Date.now();
      if (!e.lastShotTime) e.lastShotTime = now + Math.random() * 2000;
      
      const fireRate = 2000; // 2 seconds for all enemies
      
      if (now - e.lastShotTime > fireRate) {
        if (e.type === 'BASIC') {
          // Blue enemy fires one laser
          bulletsRef.current.push({
            id: Math.random().toString(),
            x: e.x + e.width / 2 - BULLET_WIDTH / 2,
            y: e.y + e.height,
            width: BULLET_WIDTH,
            height: BULLET_HEIGHT,
            speed: 4,
            damage: 1,
            angle: Math.PI,
            spawnX: e.x + e.width / 2,
            spawnY: e.y + e.height,
            isEnemy: true
          });
        } else if (e.type === 'HEAVY') {
          // Red enemy fires two lasers
          [e.width * 0.25, e.width * 0.75].forEach(offsetX => {
            bulletsRef.current.push({
              id: Math.random().toString(),
              x: e.x + offsetX - BULLET_WIDTH / 2,
              y: e.y + e.height,
              width: BULLET_WIDTH,
              height: BULLET_HEIGHT,
              speed: 4,
              damage: 1,
              angle: Math.PI,
              spawnX: e.x + offsetX,
              spawnY: e.y + e.height,
              isEnemy: true
            });
          });
        }
        e.lastShotTime = now;
      }
    });

    // Check enemy escape
    const escaped = enemiesRef.current.filter(e => e.y > GAME_HEIGHT);
    if (escaped.length > 0) {
      scoreRef.current = Math.max(0, scoreRef.current - 50 * escaped.length);
      onScoreUpdate(scoreRef.current);
    }
    enemiesRef.current = enemiesRef.current.filter(e => e.y <= GAME_HEIGHT);

    // 6. Update PowerUps
    powerUpsRef.current.forEach(pu => {
      pu.y += pu.speed;
    });
    powerUpsRef.current = powerUpsRef.current.filter(pu => pu.y <= GAME_HEIGHT);

    // 7. Update Particles
    particlesRef.current.forEach(part => {
      part.x += part.vx;
      part.y += part.vy;
      part.life -= 0.02;
    });
    particlesRef.current = particlesRef.current.filter(part => part.life > 0);

    // 8. Update Stars
    starsRef.current.forEach(s => {
      s.y += s.speed;
      if (s.y > GAME_HEIGHT) s.y = 0;
    });

    // 9. Collision Detection
    // Bullets vs Entities
    bulletsRef.current.forEach(b => {
      if (b.isEnemy) {
        // Enemy Bullet vs Player
        if (!p.invulnerable && 
            b.x < p.x + p.width &&
            b.x + b.width > p.x &&
            b.y < p.y + p.height &&
            b.y + b.height > p.y) {
          
          if (p.shield) {
            p.shield = false;
            soundService.playExplosion();
            createExplosion(p.x + p.width / 2, p.y + p.height / 2, '#06b6d4', 20);
          } else {
            p.hp--;
            onHpUpdate(p.hp);
            soundService.playExplosion(true);
            if (p.hp <= 0) {
              onGameOver(scoreRef.current, levelRef.current);
            }
          }
          p.invulnerable = true;
          p.invulnerableTimer = 2000;
          b.y = GAME_HEIGHT + 100; // Mark for removal
        }
      } else {
        // Player Bullet vs Enemies
        enemiesRef.current.forEach(e => {
          if (
            b.x < e.x + e.width &&
            b.x + b.width > e.x &&
            b.y < e.y + e.height &&
            b.y + b.height > e.y
          ) {
            e.hp -= b.damage;
            b.y = -100; // Mark for removal
            if (e.hp <= 0) {
              scoreRef.current += e.scoreValue;
              onScoreUpdate(scoreRef.current);
              
              // Gain Energy
              p.energy = Math.min(p.maxEnergy, p.energy + (e.type === 'HEAVY' ? 15 : e.type === 'FAST' ? 8 : 5));
              
              enemiesDestroyedRef.current++;
              soundService.playExplosion();
              createExplosion(e.x + e.width / 2, e.y + e.height / 2, e.color);
              spawnPowerUp(e.x + e.width / 2, e.y + e.height / 2);
              e.y = GAME_HEIGHT + 100; // Mark for removal

              // Achievement: First Blood
              if (enemiesDestroyedRef.current === 1) {
                onAchievementUnlock('first_blood');
              }
              // Achievement: Ace
              if (scoreRef.current >= 10000) {
                onAchievementUnlock('ace');
              }
            }
          }
        });
      }
    });
    bulletsRef.current = bulletsRef.current.filter(b => b.y > -20);
    enemiesRef.current = enemiesRef.current.filter(e => e.y <= GAME_HEIGHT);

    // Player vs Enemies
    if (!p.invulnerable) {
      enemiesRef.current.forEach(e => {
        if (
          p.x < e.x + e.width &&
          p.x + p.width > e.x &&
          p.y < e.y + e.height &&
          p.y + p.height > e.y
        ) {
          if (p.shield) {
            p.shield = false;
            soundService.playExplosion();
            createExplosion(p.x + p.width / 2, p.y + p.height / 2, '#06b6d4', 20);
          } else {
            p.hp--;
            onHpUpdate(p.hp);
            soundService.playExplosion(true);
            if (p.hp <= 0) {
              onGameOver(scoreRef.current, levelRef.current);
            }
          }
          p.invulnerable = true;
          p.invulnerableTimer = 2000; // 2 seconds
          e.y = GAME_HEIGHT + 100; // Destroy enemy
          createExplosion(e.x + e.width / 2, e.y + e.height / 2, e.color);
        }
      });
    }

    // Player vs PowerUps
    powerUpsRef.current.forEach(pu => {
      if (
        p.x < pu.x + pu.width &&
        p.x + p.width > pu.x &&
        p.y < pu.y + pu.height &&
        p.y + p.height > pu.y
      ) {
        powerUpsCollectedRef.current++;
        soundService.playPowerUp();
        if (pu.type === 'TRIPLE_SHOT') {
          p.powerUp = 'TRIPLE_SHOT';
          p.powerUpTimer = POWERUP_CONFIGS.TRIPLE_SHOT.duration;
        } else if (pu.type === 'SHIELD') {
          p.shield = true;
        } else if (pu.type === 'SHOTGUN') {
          if (initialWeapon === 'SHOTGUN') {
            p.powerUp = 'SHOTGUN_UPGRADE';
            p.powerUpTimer = POWERUP_CONFIGS.SHOTGUN.duration;
          } else {
            p.weapon = 'SHOTGUN';
            p.powerUpTimer = POWERUP_CONFIGS.SHOTGUN.duration;
          }
        } else if (pu.type === 'HOMING') {
          if (initialWeapon === 'HOMING') {
            p.powerUp = 'HOMING_UPGRADE';
            p.powerUpTimer = POWERUP_CONFIGS.HOMING.duration;
          } else {
            p.weapon = 'HOMING';
            p.powerUpTimer = POWERUP_CONFIGS.HOMING.duration;
          }
        }
        pu.y = GAME_HEIGHT + 100; // Mark for removal
        
        // Achievement: Power Hungry
        if (powerUpsCollectedRef.current === 5) {
          onAchievementUnlock('power_hungry');
        }
      }
    });
    powerUpsRef.current = powerUpsRef.current.filter(pu => pu.y <= GAME_HEIGHT);

    // 10. Level Up
    const nextLevelScore = levelRef.current * 2000;
    if (scoreRef.current >= nextLevelScore) {
      levelRef.current++;
      onLevelUpdate(levelRef.current);
      enemiesRef.current = []; // Clear screen
      createExplosion(GAME_WIDTH / 2, GAME_HEIGHT / 2, '#ffffff', 50);
      
      // Achievement: Unstoppable
      if (levelRef.current === 5) {
        onAchievementUnlock('unstoppable');
      }
    }

    // Achievement: Survivor
    if (Date.now() - startTimeRef.current > 60000) {
      onAchievementUnlock('survivor');
    }

    // Sync Energy to UI
    onEnergyUpdate(p.energy, p.maxEnergy);

    // Check for energy full sound
    if (p.energy >= p.maxEnergy && !wasEnergyMaxRef.current) {
      soundService.playUltimateReady();
      wasEnergyMaxRef.current = true;
    }
  };

  const draw = (ctx: CanvasRenderingContext2D) => {
    if (!ctx) return;
    const p = playerRef.current;
    ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Draw Stars
    ctx.fillStyle = 'white';
    starsRef.current.forEach(s => {
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
    });

    // Draw Particles
    particlesRef.current.forEach(part => {
      ctx.globalAlpha = part.life;
      ctx.fillStyle = part.color;
      ctx.beginPath();
      ctx.arc(part.x, part.y, part.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Draw PowerUps
    powerUpsRef.current.forEach(pu => {
      ctx.shadowBlur = 15;
      ctx.shadowColor = pu.color;
      ctx.fillStyle = pu.color;
      
      // Draw a diamond shape
      ctx.beginPath();
      ctx.moveTo(pu.x + pu.width / 2, pu.y);
      ctx.lineTo(pu.x + pu.width, pu.y + pu.height / 2);
      ctx.lineTo(pu.x + pu.width / 2, pu.y + pu.height);
      ctx.lineTo(pu.x, pu.y + pu.height / 2);
      ctx.closePath();
      ctx.fill();
      
      // Icon letter
      ctx.fillStyle = 'white';
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      let icon = 'S';
      if (pu.type === 'TRIPLE_SHOT') icon = 'T';
      if (pu.type === 'SHIELD') icon = 'S';
      if (pu.type === 'SHOTGUN') icon = 'G';
      if (pu.type === 'HOMING') icon = 'H';
      ctx.fillText(icon, pu.x + pu.width / 2, pu.y + pu.height / 2);
    });
    ctx.shadowBlur = 0;

    // Draw Enemies
    enemiesRef.current.forEach(e => {
      ctx.shadowBlur = 15;
      ctx.shadowColor = e.glowColor;
      ctx.fillStyle = e.color;
      
      if (e.type === 'BASIC') {
        // Detailed Basic Enemy
        ctx.beginPath();
        ctx.moveTo(e.x + e.width / 2, e.y + e.height); // Nose
        ctx.lineTo(e.x + e.width, e.y + e.height * 0.2); // Right wing
        ctx.lineTo(e.x + e.width * 0.7, e.y); // Right back
        ctx.lineTo(e.x + e.width * 0.3, e.y); // Left back
        ctx.lineTo(e.x, e.y + e.height * 0.2); // Left wing
        ctx.closePath();
        ctx.fill();
        
        // Cockpit or core
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.beginPath();
        ctx.arc(e.x + e.width / 2, e.y + e.height * 0.4, 4, 0, Math.PI * 2);
        ctx.fill();
      } else if (e.type === 'FAST') {
        // Detailed Fast Enemy (Sleek)
        ctx.beginPath();
        ctx.moveTo(e.x + e.width / 2, e.y + e.height);
        ctx.lineTo(e.x + e.width * 0.8, e.y + e.height * 0.6);
        ctx.lineTo(e.x + e.width, e.y);
        ctx.lineTo(e.x + e.width / 2, e.y + e.height * 0.2);
        ctx.lineTo(e.x, e.y);
        ctx.lineTo(e.x + e.width * 0.2, e.y + e.height * 0.6);
        ctx.closePath();
        ctx.fill();
        
        // Engine glow
        ctx.fillStyle = '#fde047';
        ctx.fillRect(e.x + e.width * 0.4, e.y, e.width * 0.2, 3);
      } else if (e.type === 'HEAVY') {
        // Detailed Heavy Enemy (Tanky)
        ctx.fillRect(e.x, e.y, e.width, e.height);
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.fillRect(e.x + 5, e.y + 5, e.width - 10, e.height - 10);
        
        // Turrets
        ctx.fillStyle = e.color;
        ctx.fillRect(e.x - 5, e.y + 10, 10, 10);
        ctx.fillRect(e.x + e.width - 5, e.y + 10, 10, 10);

        // HP bar
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.fillRect(e.x, e.y - 12, e.width, 6);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(e.x, e.y - 12, e.width * (e.hp / e.maxHp), 6);
      }
    });
    ctx.shadowBlur = 0;

    // Draw Ultimate Effect
    if (p.isUsingUltimate) {
      ctx.save();
      
      if (p.weapon === 'BASIC') {
        const beamCenterX = p.x + p.width / 2;
        const beamWidth = 80;
        
        // Outer glow
        const outerGradient = ctx.createLinearGradient(beamCenterX - beamWidth / 2, 0, beamCenterX + beamWidth / 2, 0);
        outerGradient.addColorStop(0, 'transparent');
        outerGradient.addColorStop(0.2, 'rgba(99, 102, 241, 0.3)');
        outerGradient.addColorStop(0.5, 'rgba(99, 102, 241, 0.6)');
        outerGradient.addColorStop(0.8, 'rgba(99, 102, 241, 0.3)');
        outerGradient.addColorStop(1, 'transparent');
        
        ctx.fillStyle = outerGradient;
        ctx.fillRect(beamCenterX - beamWidth / 2, 0, beamWidth, p.y);
        
        // Inner core
        const innerGradient = ctx.createLinearGradient(beamCenterX - 15, 0, beamCenterX + 15, 0);
        innerGradient.addColorStop(0, 'transparent');
        innerGradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.9)');
        innerGradient.addColorStop(1, 'transparent');
        
        ctx.fillStyle = innerGradient;
        ctx.fillRect(beamCenterX - 20, 0, 40, p.y);
        
        // Sparkles/Particles along the beam
        for (let i = 0; i < 3; i++) {
          const py = Math.random() * p.y;
          const px = beamCenterX + (Math.random() - 0.5) * beamWidth;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(px, py, Math.random() * 3, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (p.weapon === 'SHOTGUN') {
        // Nova Blast visual
        const radius = (1 - p.ultimateTimer / 1000) * 400;
        ctx.strokeStyle = 'rgba(236, 72, 153, 0.5)';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(p.x + p.width / 2, p.y + p.height / 2, radius, 0, Math.PI * 2);
        ctx.stroke();
        
        ctx.fillStyle = 'rgba(236, 72, 153, 0.2)';
        ctx.fill();
      } else if (p.weapon === 'HOMING') {
        // Swarm visual: Purple aura around player
        ctx.shadowBlur = 30;
        ctx.shadowColor = '#8b5cf6';
        ctx.strokeStyle = '#8b5cf6';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x + p.width / 2, p.y + p.height / 2, 60 + Math.sin(Date.now() / 100) * 10, 0, Math.PI * 2);
        ctx.stroke();
      }
      
      ctx.restore();
    }

    // Draw Bullets
    bulletsRef.current.forEach(b => {
      ctx.save();
      ctx.translate(b.x + b.width / 2, b.y + b.height / 2);
      ctx.rotate(b.angle);
      
      if (b.isEnemy) {
        ctx.fillStyle = '#ef4444'; // Red for enemy bullets
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = 8;
        ctx.fillRect(-b.width / 2, -b.height / 2, b.width, b.height);
      } else if (b.type === 'SHOTGUN') {
        ctx.fillStyle = '#ec4899';
        ctx.shadowColor = '#ec4899';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(0, 0, b.width / 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (b.type === 'HOMING') {
        ctx.fillStyle = '#8b5cf6';
        ctx.shadowColor = '#8b5cf6';
        ctx.shadowBlur = 10;
        ctx.fillRect(-b.width / 2, -b.height / 2, b.width, b.height);
        // Add a small tail or glow
        ctx.fillStyle = 'white';
        ctx.fillRect(-b.width / 4, b.height / 4, b.width / 2, b.height / 4);
      } else {
        ctx.fillStyle = '#fde047';
        ctx.shadowColor = '#fde047';
        ctx.shadowBlur = 5;
        ctx.fillRect(-b.width / 2, -b.height / 2, b.width, b.height);
      }
      
      ctx.restore();
    });
    ctx.shadowBlur = 0;

    // Draw Player
    if (!p.invulnerable || Math.floor(Date.now() / 100) % 2 === 0) {
      ctx.shadowBlur = 20;
      ctx.shadowColor = p.shield ? '#06b6d4' : '#6366f1';
      
      // Engine Glow/Flame
      const engineFlameHeight = 15 + Math.sin(Date.now() / 50) * 5;
      const gradient = ctx.createLinearGradient(0, p.y + p.height, 0, p.y + p.height + engineFlameHeight);
      gradient.addColorStop(0, '#f59e0b');
      gradient.addColorStop(1, 'transparent');
      ctx.fillStyle = gradient;
      
      // Left Engine
      ctx.fillRect(p.x + p.width * 0.2, p.y + p.height * 0.8, p.width * 0.2, engineFlameHeight);
      // Right Engine
      ctx.fillRect(p.x + p.width * 0.6, p.y + p.height * 0.8, p.width * 0.2, engineFlameHeight);

      // Ship body - Main Hull
      ctx.fillStyle = '#6366f1';
      ctx.beginPath();
      ctx.moveTo(p.x + p.width / 2, p.y); // Nose
      ctx.lineTo(p.x + p.width * 0.8, p.y + p.height * 0.4); // Right shoulder
      ctx.lineTo(p.x + p.width, p.y + p.height * 0.9); // Right wing tip
      ctx.lineTo(p.x + p.width * 0.7, p.y + p.height * 0.8); // Right inner wing
      ctx.lineTo(p.x + p.width / 2, p.y + p.height * 0.7); // Rear center
      ctx.lineTo(p.x + p.width * 0.3, p.y + p.height * 0.8); // Left inner wing
      ctx.lineTo(p.x, p.y + p.height * 0.9); // Left wing tip
      ctx.lineTo(p.x + p.width * 0.2, p.y + p.height * 0.4); // Left shoulder
      ctx.closePath();
      ctx.fill();

      // Wing Details (Darker parts)
      ctx.fillStyle = '#4338ca';
      // Left wing detail
      ctx.beginPath();
      ctx.moveTo(p.x + p.width * 0.2, p.y + p.height * 0.5);
      ctx.lineTo(p.x + p.width * 0.1, p.y + p.height * 0.8);
      ctx.lineTo(p.x + p.width * 0.3, p.y + p.height * 0.7);
      ctx.closePath();
      ctx.fill();
      // Right wing detail
      ctx.beginPath();
      ctx.moveTo(p.x + p.width * 0.8, p.y + p.height * 0.5);
      ctx.lineTo(p.x + p.width * 0.9, p.y + p.height * 0.8);
      ctx.lineTo(p.x + p.width * 0.7, p.y + p.height * 0.7);
      ctx.closePath();
      ctx.fill();

      // Cockpit
      const cockpitGradient = ctx.createRadialGradient(
        p.x + p.width / 2, p.y + p.height * 0.35, 2,
        p.x + p.width / 2, p.y + p.height * 0.35, 8
      );
      cockpitGradient.addColorStop(0, '#dbeafe');
      cockpitGradient.addColorStop(1, '#3b82f6');
      ctx.fillStyle = cockpitGradient;
      ctx.beginPath();
      ctx.ellipse(p.x + p.width / 2, p.y + p.height * 0.35, 6, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      // Stripes/Decals
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.4;
      ctx.beginPath();
      ctx.moveTo(p.x + p.width * 0.4, p.y + p.height * 0.2);
      ctx.lineTo(p.x + p.width * 0.4, p.y + p.height * 0.5);
      ctx.moveTo(p.x + p.width * 0.6, p.y + p.height * 0.2);
      ctx.lineTo(p.x + p.width * 0.6, p.y + p.height * 0.5);
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Shield effect
      if (p.shield) {
        ctx.strokeStyle = '#06b6d4';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x + p.width / 2, p.y + p.height / 2, p.width * 0.8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 0.2;
        ctx.fillStyle = '#06b6d4';
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
    ctx.shadowBlur = 0;
  };

  const loop = (time: number) => {
    update(16); // Fixed dt for simplicity
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) draw(ctx);
    }
    requestRef.current = requestAnimationFrame(loop);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(requestRef.current);
  }, [gameState]);

  return (
    <canvas
      ref={canvasRef}
      width={GAME_WIDTH}
      height={GAME_HEIGHT}
      className="w-full h-full object-contain bg-black/20"
    />
  );
};

export default GameCanvas;
