import React from 'react';

const Loader = ({ size = 'md', text = '' }) => {
  const sizeClasses = {
    sm: 'h-6 w-6 border-2',
    md: 'h-10 w-10 border-4',
    lg: 'h-14 w-14 border-4'
  };

  return (
    <div className="flex flex-col justify-center items-center gap-3 py-8">
      <div
        className={`${sizeClasses[size] || sizeClasses.md} animate-spin rounded-full border-[#A66A46] border-t-transparent`}
      />
      {text && <p className="text-sm text-[#737373] dark:text-[#A39B91] font-medium">{text}</p>}
    </div>
  );
};

export default Loader;
