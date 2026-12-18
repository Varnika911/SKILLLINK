import React from 'react';

const Table = ({ headers = [], data = [], renderRow, className = '', emptyMessage = 'No records available' }) => {
  return (
    <div
      className={`w-full overflow-x-auto rounded-xl border border-[#E6E2DC] dark:border-[#2F2A25] bg-white dark:bg-[#1E1B18] ${className}`}
    >
      <table className="min-w-full divide-y divide-[#EFECE7] dark:divide-[#2F2A25]">
        <thead className="bg-[#F4F3F1] dark:bg-[#181512]">
          <tr>
            {headers.map((header, idx) => (
              <th
                key={idx}
                scope="col"
                className="px-5 py-3.5 text-left text-xs font-bold text-[#737373] dark:text-[#A39B91] uppercase tracking-wider"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#EFECE7] dark:divide-[#2A2520] bg-white dark:bg-[#1E1B18] dark:text-[#E5E0D8]">
          {data.length > 0 ? (
            data.map((item, index) => renderRow(item, index))
          ) : (
            <tr>
              <td colSpan={headers.length} className="px-6 py-10 text-center text-sm text-[#737373] dark:text-[#A39B91]">
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Table;
