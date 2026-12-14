import React from 'react';

export function WaveDivider({
  fill = '#ed7328',
  bg = 'transparent',
  flip = false,
  className = '',
  variant = 1,
}) {
  const paths = {
    1: 'M0,64 C180,140 360,0 560,56 C760,112 960,16 1160,64 C1280,92 1370,56 1440,36 L1440,140 L0,140 Z',
    2: 'M0,48 C240,120 480,10 720,76 C960,140 1200,18 1440,58 L1440,140 L0,140 Z',
    3: 'M0,80 C200,10 420,120 680,44 C940,-20 1180,110 1440,52 L1440,140 L0,140 Z',
  };

  return (
    <div
      aria-hidden="true"
      className={`w-full overflow-hidden leading-none select-none ${flip ? 'rotate-180' : ''} ${className}`}
      style={{ backgroundColor: bg }}
    >
      <svg
        viewBox="0 0 1440 140"
        preserveAspectRatio="none"
        className="block w-full h-[56px] sm:h-[84px] md:h-[112px]"
      >
        <path d={paths[variant] || paths[1]} fill={fill} />
      </svg>
    </div>
  );
}
