import React from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, MapPin, Briefcase, Navigation, Wrench } from 'lucide-react';
import RatingStars from './RatingStars';
import StatusBadge from './StatusBadge';
import Button from './Button';
import { resolveFileUrl } from '../services/api';

const CATEGORY_TINTS = [
  'from-[#F5EDE7] to-[#EAE0D5] dark:from-[#2C221C] dark:to-[#221A15]',
  'from-[#F3EFEA] to-[#E6DDD3] dark:from-[#29241E] dark:to-[#1F1B17]',
  'from-[#F7EFE8] to-[#EBDDCE] dark:from-[#2F241D] dark:to-[#231B16]'
];

const WorkerCard = ({ worker }) => {
  const user = worker.user || {};
  const initials = (user.name || 'W')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const tintIdx = (worker._id?.charCodeAt(worker._id.length - 1) || 0) % CATEGORY_TINTS.length;
  const primaryCategory = worker.categories?.[0]?.name || 'Skilled Specialist';

  return (
    <div className="bg-white dark:bg-[#1E1B18] border border-[#E6E2DC] dark:border-[#2F2A25] rounded-xl overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:shadow-md hover:border-[#C89B84] dark:hover:border-[#A66A46] transition-all flex flex-col justify-between">
      <div>
        {/* Warm Editorial Header Banner matching reference card proportion */}
        <div className={`relative h-32 bg-gradient-to-br ${CATEGORY_TINTS[tintIdx]} p-4 flex items-end justify-between`}>
          <div className="flex items-center gap-3">
            {user.avatar ? (
              <img
                src={resolveFileUrl(user.avatar)}
                alt={user.name}
                className="w-14 h-14 rounded-xl object-cover border-2 border-white dark:border-[#2F2A25] shadow-sm"
              />
            ) : (
              <div className="w-14 h-14 rounded-xl bg-[#A66A46] text-white font-bold text-lg flex items-center justify-center border-2 border-white dark:border-[#2F2A25] shadow-sm shrink-0">
                {initials}
              </div>
            )}
            <div>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#8D5737] dark:text-[#DF9F78]">
                <Wrench size={11} /> {primaryCategory}
              </span>
              <p className="text-xs text-[#5C5750] dark:text-[#C5BEB5] font-medium line-clamp-1">
                {worker.experienceYears || 0} yrs experience · {worker.completedJobsCount || 0} jobs
              </p>
            </div>
          </div>

          <div className="absolute top-3 right-3 flex items-center gap-1.5">
            {worker.distanceKm !== undefined && worker.distanceKm !== null && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/90 dark:bg-[#1E1B18]/90 text-[#1A1A1A] dark:text-[#F5F2EE] text-[11px] font-semibold border border-[#E6E2DC] dark:border-[#3A342E]">
                <Navigation size={10} className="text-[#A66A46]" /> {worker.distanceKm} km
              </span>
            )}
            <StatusBadge status={worker.availability} />
          </div>
        </div>

        {/* Card Body */}
        <div className="p-5">
          <div className="flex items-center gap-1.5">
            <h3 className="font-bold text-[#1A1A1A] dark:text-[#F5F2EE] text-base truncate">{user.name}</h3>
            {worker.isVerified && (
              <BadgeCheck size={16} className="text-[#A66A46] shrink-0" title="Verified Professional" />
            )}
          </div>
          <p className="text-xs text-[#737373] dark:text-[#A39B91] mt-0.5 line-clamp-1">{worker.headline}</p>

          <div className="mt-2.5">
            <RatingStars rating={worker.averageRating} totalReviews={worker.totalReviews} size={14} />
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5C5750] dark:text-[#B5AEA5]">
            <span className="inline-flex items-center gap-1">
              <MapPin size={13} className="text-[#A66A46]" />
              {worker.primaryCity || user.location?.city || 'Local'}
            </span>
            <span className="inline-flex items-center gap-1">
              <Briefcase size={13} className="text-[#A66A46]" />
              Radius {worker.serviceRadiusKm || 15} km
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5 mt-3">
            {(worker.skills || []).slice(0, 3).map((skill, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 bg-[#F4F3F1] dark:bg-[#26221E] text-[#4B5563] dark:text-[#C5BEB5] border border-[#E6E2DC] dark:border-[#36302A] rounded-md text-[11px] font-medium"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="px-5 pb-5 flex items-center justify-between gap-3">
        <p className="text-base font-bold text-[#A66A46]">₹{worker.hourlyRate || 350}/hr</p>
        <Link to={`/workers/${worker._id}`}>
          <Button variant="primary" size="sm">
            View details
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default WorkerCard;