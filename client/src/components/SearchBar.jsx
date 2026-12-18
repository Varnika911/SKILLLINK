import React from 'react';
import { Search } from 'lucide-react';

const SearchBar = ({ value, onChange, placeholder = 'Search...', onSearch, className = '' }) => {
  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearch) onSearch(value);
  };

  return (
    <form onSubmit={handleSubmit} className={`relative flex items-center ${className}`}>
      <div className="absolute left-3.5 pointer-events-none text-[#8C8C8C]">
        <Search size={17} />
      </div>
      <input
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full bg-white dark:bg-[#181512] border border-[#DFDBD4] dark:border-[#36302A] focus:border-[#A66A46] focus:ring-2 focus:ring-[#C89B84]/60 rounded-lg pl-10 pr-4 py-2 text-sm text-[#1A1A1A] dark:text-[#F5F2EE] placeholder-[#8C8C8C] dark:placeholder-[#7A736B] focus:outline-none transition-all"
      />
    </form>
  );
};

export default SearchBar;
