import React from 'react';
import BookingManagement from './BookingManagement';

const JobMonitoring = () => (
  <BookingManagement
    pageTitle="Job Monitoring"
    pageSubtitle="Live tracking of Confirmed, In-Progress, and Completed service jobs across the platform"
    defaultStatus="In Progress"
  />
);

export default JobMonitoring;
