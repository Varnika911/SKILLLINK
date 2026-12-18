import React from 'react';

const Card = ({ children, className = '', title, subtitle, action, footer }) => {
  return (
    <div
      className={`bg-white dark:bg-[#1E1B18] border border-[#E6E2DC] dark:border-[#2F2A25] rounded-xl shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-hidden transition-colors ${className}`}
    >
      {(title || subtitle || action) && (
        <div className="border-b border-[#EFECE7] dark:border-[#2F2A25] px-6 py-4 flex items-center justify-between gap-4">
          <div>
            {title && <h3 className="text-base font-bold text-[#1A1A1A] dark:text-[#F5F2EE]">{title}</h3>}
            {subtitle && <p className="text-sm text-[#737373] dark:text-[#A39B91] mt-0.5">{subtitle}</p>}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      <div className="p-6">{children}</div>
      {footer && (
        <div className="border-t border-[#EFECE7] dark:border-[#2F2A25] px-6 py-4 bg-[#F9F8F6] dark:bg-[#181512]">
          {footer}
        </div>
      )}
    </div>
  );
};

export default Card;
