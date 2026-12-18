import React from 'react';

const Select = ({
  label,
  name,
  value,
  onChange,
  options = [],
  error,
  required = false,
  className = '',
  placeholder = 'Select an option',
  ...props
}) => {
  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label className="block text-xs font-semibold uppercase tracking-wider text-[#5C5750] dark:text-[#B5AEA5] mb-1.5">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <select
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        className={`w-full bg-white dark:bg-[#181512] border ${
          error
            ? 'border-red-500 focus:ring-red-500'
            : 'border-[#DFDBD4] dark:border-[#36302A] focus:ring-[#C89B84] focus:border-[#A66A46]'
        } text-[#1A1A1A] dark:text-[#F5F2EE] rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 transition-all duration-200`}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <span className="text-xs text-red-600 mt-1 block">{error}</span>}
    </div>
  );
};

export default Select;
