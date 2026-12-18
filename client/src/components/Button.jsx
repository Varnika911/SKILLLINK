import React from 'react';

const Button = ({
  children,
  type = 'button',
  variant = 'primary',
  size = 'md',
  onClick,
  disabled = false,
  className = '',
  ...props
}) => {
  const baseStyle =
    'inline-flex items-center justify-center gap-2 font-semibold rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-[#141210] disabled:opacity-50 disabled:cursor-not-allowed';

  const variants = {
    primary: 'bg-[#A66A46] hover:bg-[#8D5737] text-white shadow-sm focus:ring-[#A66A46]',
    secondary: 'bg-[#F47C20] hover:bg-[#DC6A14] text-white shadow-sm focus:ring-[#F47C20]',
    accent: 'bg-[#2C2420] hover:bg-[#1A1512] dark:bg-[#A66A46] dark:hover:bg-[#8D5737] text-white shadow-sm focus:ring-[#A66A46]',
    danger: 'bg-red-600 hover:bg-red-700 text-white shadow-sm focus:ring-red-500',
    success: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm focus:ring-emerald-500',
    outline:
      'border border-[#E2DDD6] dark:border-[#3A342E] bg-white dark:bg-[#1E1B18] text-[#374151] dark:text-[#E5E0D8] hover:bg-[#F4F3F1] dark:hover:bg-[#2A2521] focus:ring-[#A66A46]',
    ghost:
      'text-[#4B5563] dark:text-[#C5BEB5] hover:bg-[#F4F3F1] dark:hover:bg-[#2A2521] hover:text-[#1A1A1A] dark:hover:text-white focus:ring-[#A66A46]'
  };

  const sizes = {
    sm: 'px-3.5 py-1.5 text-xs',
    md: 'px-4 py-2.5 text-sm',
    lg: 'px-6 py-3 text-base'
  };

  return (
    <button
      type={type}
      className={`${baseStyle} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      onClick={onClick}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
