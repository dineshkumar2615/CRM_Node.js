import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import BookingPage from './pages/BookingPage';
import RequestsPage from './pages/faculty/RequestsPage';
import AdminBookingsPage from './pages/admin/BookingsPage';
import ManageResources from './pages/admin/ManageResources';
import ManageUsers from './pages/admin/ManageUsers';
import ManageAnnouncements from './pages/admin/ManageAnnouncements';
import ComplaintsPage from './pages/student/ComplaintsPage';
import AdminComplaintsPage from './pages/admin/AdminComplaintsPage';
import ProtectedRoute from './components/ProtectedRoute';
import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <>
      <Toaster position="top-center" />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/book" element={
          <ProtectedRoute roles={['Student', 'Faculty', 'Admin', 'Principal']}>
            <BookingPage />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/requests" element={
          <ProtectedRoute roles={['Faculty']}>
            <RequestsPage />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/bookings" element={
          <ProtectedRoute roles={['Admin', 'Principal']}>
            <AdminBookingsPage />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/resources" element={
          <ProtectedRoute roles={['Admin', 'Principal']}>
            <ManageResources />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/users" element={
          <ProtectedRoute roles={['Admin', 'Principal']}>
            <ManageUsers />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/announcements" element={
          <ProtectedRoute roles={['Admin', 'Principal']}>
            <ManageAnnouncements />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/admin/complaints" element={
          <ProtectedRoute roles={['Admin', 'Principal']}>
            <AdminComplaintsPage />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/complaints" element={
          <ProtectedRoute roles={['Student']}>
            <ComplaintsPage />
          </ProtectedRoute>
        } />
        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    </>
  );
}

export default App;
