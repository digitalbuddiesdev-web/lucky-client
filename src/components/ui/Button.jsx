import React from 'react';
import { Link } from 'react-router-dom';

/**
 * Pa'lais button rules:
 * - Primary Filled: Deep Indigo (#234386) background, Pure White text, 32px radius, uppercase wide-tracked, no border, no shadow.
 * - Secondary Outlined: Transparent, 2px Burnt Orange (#ed7328) border, Burnt Orange text, 32px radius.
 * - Ghost Indigo: Outlined Deep Indigo pill for compact utility actions.
 */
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
    'inline-flex items-center justify-center gap-2 sm:gap-2.5 rounded-[32px] font-nav font-medium uppercase text-center transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';

  const variants = {
    primary: 'bg-[#234386] text-white hover:bg-[#1a3369]',
    secondary:
      'bg-transparent border-2 border-[#ed7328] text-[#ed7328] hover:bg-[#ed7328]/8',
    outlineIndigo:
      'bg-transparent border-[1.5px] border-[#234386] text-[#234386] hover:bg-[#234386] hover:text-white',
    white: 'bg-white text-[#234386] hover:bg-[#fbf9f6]',
  };

  const sizes = {
    sm: 'px-4 py-2.5 sm:px-5 text-[11px] tracking-[0.12em] sm:tracking-[0.14em]',
    md: 'px-5 py-3 sm:px-8 sm:py-4 text-[11px] sm:text-[12px] tracking-[0.12em] sm:tracking-[0.13em]',
    lg: 'px-6 py-3.5 sm:px-10 sm:py-4 text-[11px] sm:text-[13px] tracking-[0.12em] sm:tracking-[0.15em]',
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
