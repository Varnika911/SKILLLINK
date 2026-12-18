import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import Loader from './components/Loader';

// Keep landing page eager for instant first paint
import LandingPage from './pages/LandingPage';

// Lazy-loaded Public Pages
const BrowseServices = lazy(() => import('./pages/BrowseServices'));
const SearchWorkers = lazy(() => import('./pages/SearchWorkers'));
const WorkerProfileDetails = lazy(() => import('./pages/WorkerProfileDetails'));
const NotFound = lazy(() => import('./pages/NotFound'));

// Lazy-loaded Auth Pages
const CustomerLogin = lazy(() => import('./pages/CustomerLogin'));
const CustomerRegister = lazy(() => import('./pages/CustomerRegister'));
const WorkerLogin = lazy(() => import('./pages/WorkerLogin'));
const WorkerRegister = lazy(() => import('./pages/WorkerRegister'));
const AdminLogin = lazy(() => import('./pages/AdminLogin'));

// Lazy-loaded Shared Protected Pages
const NotificationsPage = lazy(() => import('./pages/shared/NotificationsPage'));
const MessagesPage = lazy(() => import('./pages/shared/MessagesPage'));
const UserProfilePage = lazy(() => import('./pages/shared/UserProfilePage'));

// Lazy-loaded Customer Pages
const CustomerDashboard = lazy(() => import('./pages/customer/CustomerDashboard'));
const CreateServiceRequest = lazy(() => import('./pages/customer/CreateServiceRequest'));
const CustomerBookings = lazy(() => import('./pages/customer/CustomerBookings'));
const ViewQuotations = lazy(() => import('./pages/customer/ViewQuotations'));
const BookingDetails = lazy(() => import('./pages/customer/BookingDetails'));
const PaymentPage = lazy(() => import('./pages/customer/PaymentPage'));
const PaymentHistory = lazy(() => import('./pages/customer/PaymentHistory'));
const InvoicePage = lazy(() => import('./pages/customer/InvoicePage'));
const RatingsReviews = lazy(() => import('./pages/customer/RatingsReviews'));
const RaiseDispute = lazy(() => import('./pages/customer/RaiseDispute'));

// Lazy-loaded Worker Pages
const WorkerDashboard = lazy(() => import('./pages/worker/WorkerDashboard'));
const WorkerProfileManagement = lazy(() => import('./pages/worker/WorkerProfileManagement'));
const UploadVerificationDocs = lazy(() => import('./pages/worker/UploadVerificationDocs'));
const VerificationStatus = lazy(() => import('./pages/worker/VerificationStatus'));
const AvailableJobs = lazy(() => import('./pages/worker/AvailableJobs'));
const JobDetails = lazy(() => import('./pages/worker/JobDetails'));
const SubmitQuotation = lazy(() => import('./pages/worker/SubmitQuotation'));
const ManageQuotations = lazy(() => import('./pages/worker/ManageQuotations'));
const WorkerBookings = lazy(() => import('./pages/worker/WorkerBookings'));
const ActiveJobs = lazy(() => import('./pages/worker/ActiveJobs'));
const CompletedJobs = lazy(() => import('./pages/worker/CompletedJobs'));
const EarningsDashboard = lazy(() => import('./pages/worker/EarningsDashboard'));
const WorkerPaymentHistory = lazy(() => import('./pages/worker/WorkerPaymentHistory'));
const CustomerReviews = lazy(() => import('./pages/worker/CustomerReviews'));
const WorkerSettings = lazy(() => import('./pages/worker/WorkerSettings'));

// Lazy-loaded Admin Pages
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const ManageCustomers = lazy(() => import('./pages/admin/ManageCustomers'));
const ManageWorkers = lazy(() => import('./pages/admin/ManageWorkers'));
const WorkerVerification = lazy(() => import('./pages/admin/WorkerVerification'));
const ServiceCategoryManagement = lazy(() => import('./pages/admin/ServiceCategoryManagement'));
const BookingManagement = lazy(() => import('./pages/admin/BookingManagement'));
const JobMonitoring = lazy(() => import('./pages/admin/JobMonitoring'));
const DisputeManagement = lazy(() => import('./pages/admin/DisputeManagement'));
const PromotionalOffers = lazy(() => import('./pages/admin/PromotionalOffers'));
const PaymentManagement = lazy(() => import('./pages/admin/PaymentManagement'));
const ReportsAnalytics = lazy(() => import('./pages/admin/ReportsAnalytics'));

const PageFallback = () => (
  <div className="min-h-screen bg-[#F9F8F6] dark:bg-[#141210] flex items-center justify-center">
    <Loader text="Loading..." />
  </div>
);

function App() {
  return (
    <ThemeProvider>
      <Router>
        <AuthProvider>
          <ToastProvider>
            <Suspense fallback={<PageFallback />}>
              <Routes>
                {/* Public Marketplace Routes */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/services" element={<BrowseServices />} />
                <Route path="/workers" element={<SearchWorkers />} />
                <Route path="/workers/:id" element={<WorkerProfileDetails />} />

                {/* Auth Routes */}
                <Route path="/login" element={<Navigate to="/customer/login" replace />} />
                <Route path="/register" element={<Navigate to="/customer/register" replace />} />
                <Route path="/customer/login" element={<CustomerLogin />} />
                <Route path="/customer/register" element={<CustomerRegister />} />
                <Route path="/worker/login" element={<WorkerLogin />} />
                <Route path="/worker/register" element={<WorkerRegister />} />
                <Route path="/admin/login" element={<AdminLogin />} />

                {/* Customer Protected Routes */}
                <Route path="/customer/dashboard" element={<ProtectedRoute allowedRoles={['customer']}><CustomerDashboard /></ProtectedRoute>} />
                <Route path="/customer/request" element={<ProtectedRoute allowedRoles={['customer']}><CreateServiceRequest /></ProtectedRoute>} />
                <Route path="/customer/bookings" element={<ProtectedRoute allowedRoles={['customer']}><CustomerBookings /></ProtectedRoute>} />
                <Route path="/customer/bookings/:id" element={<ProtectedRoute allowedRoles={['customer']}><BookingDetails /></ProtectedRoute>} />
                <Route path="/customer/bookings/:bookingId/quotations" element={<ProtectedRoute allowedRoles={['customer']}><ViewQuotations /></ProtectedRoute>} />
                <Route path="/customer/pay/:bookingId" element={<ProtectedRoute allowedRoles={['customer']}><PaymentPage /></ProtectedRoute>} />
                <Route path="/customer/payments" element={<ProtectedRoute allowedRoles={['customer']}><PaymentHistory /></ProtectedRoute>} />
                <Route path="/customer/invoices/:paymentId" element={<ProtectedRoute allowedRoles={['customer']}><InvoicePage /></ProtectedRoute>} />
                <Route path="/customer/notifications" element={<ProtectedRoute allowedRoles={['customer']}><NotificationsPage /></ProtectedRoute>} />
                <Route path="/customer/messages" element={<ProtectedRoute allowedRoles={['customer']}><MessagesPage /></ProtectedRoute>} />
                <Route path="/customer/reviews" element={<ProtectedRoute allowedRoles={['customer']}><RatingsReviews /></ProtectedRoute>} />
                <Route path="/customer/disputes" element={<ProtectedRoute allowedRoles={['customer']}><RaiseDispute /></ProtectedRoute>} />
                <Route path="/customer/profile" element={<ProtectedRoute allowedRoles={['customer']}><UserProfilePage /></ProtectedRoute>} />

                {/* Worker Protected Routes */}
                <Route path="/worker/dashboard" element={<ProtectedRoute allowedRoles={['worker']}><WorkerDashboard /></ProtectedRoute>} />
                <Route path="/worker/profile" element={<ProtectedRoute allowedRoles={['worker']}><WorkerProfileManagement /></ProtectedRoute>} />
                <Route path="/worker/documents" element={<ProtectedRoute allowedRoles={['worker']}><UploadVerificationDocs /></ProtectedRoute>} />
                <Route path="/worker/verification-status" element={<ProtectedRoute allowedRoles={['worker']}><VerificationStatus /></ProtectedRoute>} />
                <Route path="/worker/jobs" element={<ProtectedRoute allowedRoles={['worker']}><AvailableJobs /></ProtectedRoute>} />
                <Route path="/worker/jobs/:id" element={<ProtectedRoute allowedRoles={['worker']}><JobDetails /></ProtectedRoute>} />
                <Route path="/worker/jobs/:id/quote" element={<ProtectedRoute allowedRoles={['worker']}><SubmitQuotation /></ProtectedRoute>} />
                <Route path="/worker/quotations" element={<ProtectedRoute allowedRoles={['worker']}><ManageQuotations /></ProtectedRoute>} />
                <Route path="/worker/bookings" element={<ProtectedRoute allowedRoles={['worker']}><WorkerBookings /></ProtectedRoute>} />
                <Route path="/worker/active-jobs" element={<ProtectedRoute allowedRoles={['worker']}><ActiveJobs /></ProtectedRoute>} />
                <Route path="/worker/completed-jobs" element={<ProtectedRoute allowedRoles={['worker']}><CompletedJobs /></ProtectedRoute>} />
                <Route path="/worker/earnings" element={<ProtectedRoute allowedRoles={['worker']}><EarningsDashboard /></ProtectedRoute>} />
                <Route path="/worker/payments" element={<ProtectedRoute allowedRoles={['worker']}><WorkerPaymentHistory /></ProtectedRoute>} />
                <Route path="/worker/invoices/:paymentId" element={<ProtectedRoute allowedRoles={['worker']}><InvoicePage /></ProtectedRoute>} />
                <Route path="/worker/disputes" element={<ProtectedRoute allowedRoles={['worker']}><RaiseDispute /></ProtectedRoute>} />
                <Route path="/worker/notifications" element={<ProtectedRoute allowedRoles={['worker']}><NotificationsPage /></ProtectedRoute>} />
                <Route path="/worker/messages" element={<ProtectedRoute allowedRoles={['worker']}><MessagesPage /></ProtectedRoute>} />
                <Route path="/worker/reviews" element={<ProtectedRoute allowedRoles={['worker']}><CustomerReviews /></ProtectedRoute>} />
                <Route path="/worker/settings" element={<ProtectedRoute allowedRoles={['worker']}><WorkerSettings /></ProtectedRoute>} />

                {/* Admin Protected Routes */}
                <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
                <Route path="/admin/customers" element={<ProtectedRoute allowedRoles={['admin']}><ManageCustomers /></ProtectedRoute>} />
                <Route path="/admin/workers" element={<ProtectedRoute allowedRoles={['admin']}><ManageWorkers /></ProtectedRoute>} />
                <Route path="/admin/verification" element={<ProtectedRoute allowedRoles={['admin']}><WorkerVerification /></ProtectedRoute>} />
                <Route path="/admin/categories" element={<ProtectedRoute allowedRoles={['admin']}><ServiceCategoryManagement /></ProtectedRoute>} />
                <Route path="/admin/bookings" element={<ProtectedRoute allowedRoles={['admin']}><BookingManagement /></ProtectedRoute>} />
                <Route path="/admin/jobs" element={<ProtectedRoute allowedRoles={['admin']}><JobMonitoring /></ProtectedRoute>} />
                <Route path="/admin/disputes" element={<ProtectedRoute allowedRoles={['admin']}><DisputeManagement /></ProtectedRoute>} />
                <Route path="/admin/promotions" element={<ProtectedRoute allowedRoles={['admin']}><PromotionalOffers /></ProtectedRoute>} />
                <Route path="/admin/payments" element={<ProtectedRoute allowedRoles={['admin']}><PaymentManagement /></ProtectedRoute>} />
                <Route path="/admin/invoices/:paymentId" element={<ProtectedRoute allowedRoles={['admin']}><InvoicePage /></ProtectedRoute>} />
                <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={['admin']}><ReportsAnalytics /></ProtectedRoute>} />
                <Route path="/admin/profile" element={<ProtectedRoute allowedRoles={['admin']}><UserProfilePage /></ProtectedRoute>} />

                {/* Catch-all */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </ToastProvider>
        </AuthProvider>
      </Router>
    </ThemeProvider>
  );
}

export default App;
