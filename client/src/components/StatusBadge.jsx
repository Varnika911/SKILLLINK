import React from 'react';
import Badge from './Badge';

const STATUS_VARIANT_MAP = {
  Pending: 'warning',
  'Under Review': 'info',
  'Quotation Received': 'purple',
  'Revision Requested': 'warning',
  Confirmed: 'info',
  'In Progress': 'primary',
  Completed: 'success',
  Approved: 'success',
  Verified: 'success',
  Accepted: 'success',
  Paid: 'success',
  Available: 'success',
  Busy: 'warning',
  Offline: 'secondary',
  Cancelled: 'secondary',
  Rejected: 'danger',
  Disputed: 'danger',
  Failed: 'danger',
  Open: 'danger',
  'Under Investigation': 'warning',
  Resolved: 'success',
  Closed: 'secondary',
  Unpaid: 'warning'
};

const StatusBadge = ({ status, className = '' }) => {
  return (
    <Badge variant={STATUS_VARIANT_MAP[status] || 'secondary'} className={className}>
      {status}
    </Badge>
  );
};

export default StatusBadge;
