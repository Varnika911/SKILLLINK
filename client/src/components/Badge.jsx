import React from 'react';

const Badge = ({ children, variant = 'info', className = '' }) => {
  const variants = {
    primary: 'bg-[#FBF5F1] text-[#A66A46] border border-[#EBD8CC] dark:bg-[#2C211B] dark:text-[#DF9F78] dark:border-[#493428]',
    purple: 'bg-orange-50 text-[#C85F12] border border-orange-200 dark:bg-orange-950/40 dark:text-orange-300 dark:border-orange-900',
    secondary: 'bg-[#F4F3F1] text-[#5C5750] border border-[#E2DDD6] dark:bg-[#26221E] dark:text-[#C5BEB5] dark:border-[#3A342E]',
    success: 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900',
    danger: 'bg-red-50 text-red-700 border border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-900',
    warning: 'bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900',
    info: 'bg-stone-100 text-stone-700 border border-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:border-stone-700'
  };

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${variants[variant] || variants.info} ${className}`}
    >
      {children}
    </span>
  );
};

export default Badge;
