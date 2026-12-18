import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Button from './Button';

const Pagination = ({ currentPage, totalPages, onPageChange, className = '' }) => {
  if (!totalPages || totalPages <= 1) return null;

  return (
    <div className={`flex items-center justify-between py-4 ${className}`}>
      <div className="flex flex-1 justify-between sm:hidden">
        <Button variant="outline" size="sm" onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1}>
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          Next
        </Button>
      </div>
      <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
        <p className="text-sm text-slate-500">
          Page <span className="font-semibold text-slate-900">{currentPage}</span> of{' '}
          <span className="font-semibold text-slate-900">{totalPages}</span>
        </p>
        <nav className="inline-flex rounded-xl shadow-sm border border-slate-200 bg-white overflow-hidden">
          <button
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="px-3 py-2 text-slate-500 hover:bg-slate-50 disabled:opacity-40"
          >
            <ChevronLeft size={16} />
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              onClick={() => onPageChange(page)}
              className={`px-3.5 py-2 text-sm font-semibold border-l border-slate-200 ${
                page === currentPage ? 'bg-indigo-700 text-white' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {page}
            </button>
          ))}
          <button
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="px-3 py-2 text-slate-500 hover:bg-slate-50 border-l border-slate-200 disabled:opacity-40"
          >
            <ChevronRight size={16} />
          </button>
        </nav>
      </div>
    </div>
  );
};

export default Pagination;
