import React from 'react';
import { Star } from 'lucide-react';

const RatingStars = ({ rating = 0, totalReviews, size = 15, interactive = false, onChange }) => {
  const rounded = Math.round(rating);
  return (
    <div className="inline-flex items-center gap-1">
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= (interactive ? rating : rounded);
          return (
            <button
              key={star}
              type="button"
              disabled={!interactive}
              onClick={() => interactive && onChange && onChange(star)}
              className={interactive ? 'cursor-pointer hover:scale-110 transition-transform' : 'cursor-default'}
            >
              <Star
                size={size}
                className={filled ? 'text-[#F5B400] fill-[#F5B400]' : 'text-[#D6D3CE] dark:text-[#443E37]'}
              />
            </button>
          );
        })}
      </div>
      {!interactive && (
        <span className="text-xs font-semibold text-[#1A1A1A] dark:text-[#F5F2EE] ml-1">
          {Number(rating || 0).toFixed(1)}
          {totalReviews !== undefined && (
            <span className="text-[#8C8C8C] dark:text-[#9E968C] font-normal"> ({totalReviews} reviews)</span>
          )}
        </span>
      )}
    </div>
  );
};

export default RatingStars;
