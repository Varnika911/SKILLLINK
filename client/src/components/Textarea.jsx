import React from 'react';

const Textarea = ({
  label,
  name,
  value,
  onChange,
  placeholder,
  error,
  required = false,
  rows = 4,
  className = '',
  ...props
}) => {
  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label className="block text-xs font-semibold uppercase tracking-wider text-[#5C5750] dark:text-[#B5AEA5] mb-1.5">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <textarea
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        rows={rows}
        className={`w-full bg-white dark:bg-[#181512] border ${
          error
            ? 'border-red-500 focus:ring-red-500'
            : 'border-[#DFDBD4] dark:border-[#36302A] focus:ring-[#C89B84] focus:border-[#A66A46]'
        } text-[#1A1A1A] dark:text-[#F5F2EE] placeholder-[#8C8C8C] dark:placeholder-[#7A736B] rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 transition-all duration-200`}
        {...props}
      />
      {error && <span className="text-xs text-red-600 mt-1 block">{error}</span>}
    </div>
  );
};

export default Textarea;
