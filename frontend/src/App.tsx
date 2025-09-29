import { Navigate, Route, Routes } from 'react-router-dom';

import { AppLayout } from './components/layout/AppLayout';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { SearchFlightsPage } from './pages/SearchFlightsPage';
import { FlightDetailsPage } from './pages/FlightDetailsPage';
import { BookingCheckoutPage } from './pages/BookingCheckoutPage';
import { MyBookingsPage } from './pages/MyBookingsPage';
import { LoyaltyPage } from './pages/LoyaltyPage';
import { NewsListPage } from './pages/NewsListPage';
import { NewsDetailPage } from './pages/NewsDetailPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { AdminLayout } from './pages/admin/AdminLayout';
import { FlightsAdminPage } from './pages/admin/FlightsAdminPage';
import { PlanesAdminPage } from './pages/admin/PlanesAdminPage';
import { NewsAdminPage } from './pages/admin/NewsAdminPage';
import { UsersAdminPage } from './pages/admin/UsersAdminPage';
import { AdminDashboard } from './pages/admin/AdminDashboard';

export default function App() {
  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<Navigate to="/flights" replace />} />
        <Route path="/flights" element={<SearchFlightsPage />} />
        <Route path="/flights/:flightId" element={<FlightDetailsPage />} />
        <Route
          path="/checkout/:flightId"
          element={
            <ProtectedRoute>
              <BookingCheckoutPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/bookings"
          element={
            <ProtectedRoute>
              <MyBookingsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/loyalty"
          element={
            <ProtectedRoute>
              <LoyaltyPage />
            </ProtectedRoute>
          }
        />
        <Route path="/news" element={<NewsListPage />} />
        <Route path="/news/:slug" element={<NewsDetailPage />} />
        <Route path="/auth/login" element={<LoginPage />} />
        <Route path="/auth/register" element={<RegisterPage />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute roles={['ADMIN', 'SUPER_ADMIN']}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="flights" element={<FlightsAdminPage />} />
          <Route path="planes" element={<PlanesAdminPage />} />
          <Route path="news" element={<NewsAdminPage />} />
          <Route path="users" element={<UsersAdminPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppLayout>
  );
}
