import React, { useEffect, useState } from 'react';

interface ProjectileProps {
  id: string;
  from: { x: number; y: number };
  to: { x: number; y: number };
  type: string;
  startTime: number;
}

// 不同投射物的配置
const PROJECTILE_CONFIGS = {
  tank_shell: {
    width: '16px',
    height: '4px',
    color: '#fbbf24', // 黄色炮弹
    trailColor: '#fbbf24',
    trailWidth: '12px',
    duration: 500,
    glowColor: 'rgba(251, 191, 36, 0.8)'
  },
  bullet: {
    width: '8px',
    height: '2px',
    color: '#60a5fa', // 蓝色子弹
    trailColor: '#93c5fd',
    trailWidth: '6px',
    duration: 300,
    glowColor: 'rgba(96, 165, 250, 0.6)'
  }
};

const Projectile: React.FC<ProjectileProps> = ({ from, to, type }) => {
  const [progress, setProgress] = useState(0);
  const config = PROJECTILE_CONFIGS[type as keyof typeof PROJECTILE_CONFIGS] || PROJECTILE_CONFIGS.bullet;

  useEffect(() => {
    const startTime = Date.now();
    
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const newProgress = Math.min(elapsed / config.duration, 1);
      
      setProgress(newProgress);
      
      if (newProgress < 1) {
        requestAnimationFrame(animate);
      }
    };
    
    requestAnimationFrame(animate);
  }, [config.duration]);

  const currentX = from.x + (to.x - from.x) * progress;
  const currentY = from.y + (to.y - from.y) * progress;
  const angle = Math.atan2(to.y - from.y, to.x - from.x);

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        transform: `translate(${currentX}px, ${currentY}px) rotate(${angle}rad)`,
        width: config.width,
        height: config.height,
        backgroundColor: config.color,
        borderRadius: '2px',
        zIndex: 2000,
        boxShadow: `0 0 10px ${config.glowColor}`,
        transition: 'transform 0.05s linear',
      }}
    >
      {/* 尾焰效果 */}
      <div
        style={{
          position: 'absolute',
          right: '100%',
          top: '50%',
          transform: 'translateY(-50%)',
          width: config.trailWidth,
          height: config.height,
          background: `linear-gradient(to left, ${config.trailColor}, transparent)`,
          borderRadius: '1px',
          opacity: 0.8,
        }}
      />

      {/* 子弹特有的粒子效果 */}
      {type === 'bullet' && (
        <div
          style={{
            position: 'absolute',
            right: '80%',
            top: '50%',
            transform: 'translateY(-50%)',
            width: '3px',
            height: '3px',
            backgroundColor: config.color,
            borderRadius: '50%',
            filter: 'blur(1px)',
            opacity: 0.6,
          }}
        />
      )}
    </div>
  );
};

export default Projectile;