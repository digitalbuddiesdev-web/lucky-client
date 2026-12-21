import React from 'react';
import { Link } from 'react-router-dom';

export function Button({
  variant = 'primary',
  size = 'md',
  to,
  href,
  className = '',
  children,
  ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-full font-bold text-center transition-all duration-150 active:scale-[0.98] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';

  const variants = {
    primary: 'bg-[#EE3E42] text-white hover:bg-[#DC0000] shadow-sm',
    secondary: 'bg-white border border-[#EE3E42] text-[#DC0000] hover:bg-[#FFF0EA]',
    outlineIndigo: 'bg-white border border-gray-300 text-[#1f2937] hover:border-[#EE3E42] hover:text-[#DC0000]',
    white: 'bg-white text-[#DC0000] hover:bg-[#FFF0EA] shadow-sm',
  };

  const sizes = {
    sm: 'px-4 py-2 text-[12px]',
    md: 'px-5 py-2.5 text-[13px]',
    lg: 'px-6 py-3 text-[14px]',
  };

  const classes = `${base} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`;

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }
  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {children}
      </a>
    );
  }
  return (
    <button className={classes} {...props}>
      {children}
    </button>
  );
}
