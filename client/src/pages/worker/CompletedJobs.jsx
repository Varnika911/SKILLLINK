import React from 'react';
import WorkerBookings from './WorkerBookings';

const CompletedJobs = () => (
  <WorkerBookings
    pageTitle="Completed Jobs"
    pageSubtitle="History of services you have successfully completed"
    statusQuery="Completed"
  />
);

export default CompletedJobs;
