import React from 'react';
import WorkerBookings from './WorkerBookings';

const ActiveJobs = () => (
  <WorkerBookings
    pageTitle="Active Jobs"
    pageSubtitle="Manage Confirmed and In-Progress customer jobs"
    statusQuery="Confirmed,In Progress"
  />
);

export default ActiveJobs;
