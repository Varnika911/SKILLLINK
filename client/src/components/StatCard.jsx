import React from 'react';

const StatCard = ({ title, value, subtitle, icon: Icon, color = 'indigo' }) => {
  const colorMap = {
    indigo: 'bg-[#FBF5F1] text-[#A66A46] dark:bg-[#2D221B] dark:text-[#D99B74]',
    purple: 'bg-orange-50 text-[#F47C20] dark:bg-orange-950/40 dark:text-orange-300',
    blue: 'bg-stone-100 text-[#5C5750] dark:bg-[#292520] dark:text-[#D6CFC6]',
    emerald: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
    amber: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300',
    red: 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300'
  };

  return (
    <div className="bg-white dark:bg-[#1E1B18] border border-[#E6E2DC] dark:border-[#2F2A25] rounded-xl p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:shadow-md transition-all">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#737373] dark:text-[#A39B91]">{title}</p>
          <p className="text-2xl font-extrabold text-[#1A1A1A] dark:text-[#F5F2EE] mt-1.5">{value}</p>
          {subtitle && <p className="text-xs text-[#737373] dark:text-[#A39B91] mt-1">{subtitle}</p>}
        </div>
        {Icon && (
          <div className={`p-3 rounded-lg ${colorMap[color] || colorMap.indigo}`}>
            <Icon size={20} />
          </div>
        )}
      </div>
    </div>
  );
};

export default StatCard;
