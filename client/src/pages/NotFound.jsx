import React from 'react';
import { Link } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout';
import Button from '../components/Button';

const NotFound = () => {
  return (
    <PublicLayout>
      <div className="max-w-xl mx-auto px-6 py-24 text-center">
        <p className="text-6xl font-extrabold text-indigo-700">404</p>
        <h1 className="text-2xl font-bold text-slate-900 mt-3">Page Not Found</h1>
        <p className="text-sm text-slate-500 mt-2 mb-6">
          The page you are looking for doesn't exist or has been moved.
        </p>
        <Link to="/">
          <Button>Return Home</Button>
        </Link>
      </div>
    </PublicLayout>
  );
};

export default NotFound;
