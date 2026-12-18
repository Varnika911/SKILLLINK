import React, { useEffect } from 'react';
import { X } from 'lucide-react';

const Modal = ({ isOpen, onClose, title, children, size = 'md', footer }) => {
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleEscape);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl'
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div
        className={`w-full ${sizeClasses[size] || sizeClasses.md} bg-white dark:bg-[#1E1B18] rounded-xl overflow-hidden shadow-2xl border border-[#E6E2DC] dark:border-[#2F2A25] flex flex-col max-h-[90vh]`}
      >
        <div className="flex items-center justify-between border-b border-[#EFECE7] dark:border-[#2F2A25] px-6 py-4">
          <h3 className="text-lg font-bold text-[#1A1A1A] dark:text-[#F5F2EE]">{title}</h3>
          <button
            onClick={onClose}
            className="text-[#737373] hover:text-[#1A1A1A] dark:hover:text-white hover:bg-[#F4F3F1] dark:hover:bg-[#2A2520] p-1.5 rounded-lg transition-colors"
          >
            <X size={18} />
          </button>
        </div>
        <div className="p-6 overflow-y-auto flex-1">{children}</div>
        {footer && (
          <div className="border-t border-[#EFECE7] dark:border-[#2F2A25] px-6 py-4 bg-[#F9F8F6] dark:bg-[#181512] flex justify-end gap-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export default Modal;
