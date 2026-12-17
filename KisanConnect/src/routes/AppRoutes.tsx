import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout, PublicLayout } from '../components/layout/Layouts';
import ProtectedRoute from './ProtectedRoute';
import HomePage from '../pages/public/HomePage';
import LoginPage from '../pages/public/LoginPage';
import RegisterPage from '../pages/public/RegisterPage';
import MarketplacePage from '../pages/public/MarketplacePage';
import ProductDetailsPage from '../pages/public/ProductDetailsPage';
import FarmerProfilePage from '../pages/public/FarmerProfilePage';
import AboutPage from '../pages/public/AboutPage';
import ContactPage from '../pages/public/ContactPage';
import NotFoundPage from '../pages/public/NotFoundPage';
import FarmerDashboard from '../pages/farmer/FarmerDashboard';
import ListingFormPage from '../pages/farmer/ListingFormPage';
import ManageListingsPage from '../pages/farmer/ManageListingsPage';
import BuyerDashboard from '../pages/buyer/BuyerDashboard';
import AdminDashboard from '../pages/admin/AdminDashboard';
import MessagesPage from '../pages/shared/MessagesPage';
import EnquiriesPage from '../pages/shared/EnquiriesPage';
import NegotiationsPage from '../pages/shared/NegotiationsPage';
import OrdersPage from '../pages/shared/OrdersPage';
import OrderDetailsPage from '../pages/shared/OrderDetailsPage';
import NotificationsPage from '../pages/shared/NotificationsPage';
import ProfilePage from '../pages/shared/ProfilePage';
import ReviewsPage from '../pages/shared/ReviewsPage';
import RequirementsPage from '../pages/shared/RequirementsPage';
import AnalyticsPage from '../pages/shared/AnalyticsPage';

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<HomePage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="marketplace" element={<MarketplacePage />} />
        <Route path="product/:id" element={<ProductDetailsPage />} />
        <Route path="farmers/:id" element={<FarmerProfilePage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="contact" element={<ContactPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="orders" element={<OrdersPage />} />
          <Route path="orders/:id" element={<OrderDetailsPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="requirements" element={<RequirementsPage />} />
          <Route element={<ProtectedRoute roles={['farmer', 'buyer']} />}>
            <Route path="messages" element={<MessagesPage />} />
            <Route path="messages/:id" element={<MessagesPage />} />
            <Route path="enquiries" element={<EnquiriesPage />} />
            <Route path="negotiations" element={<NegotiationsPage />} />
            <Route path="reviews" element={<ReviewsPage />} />
          </Route>
          <Route element={<ProtectedRoute roles={['farmer']} />}>
            <Route path="farmer" element={<FarmerDashboard />} />
            <Route path="farmer/add-product" element={<ListingFormPage />} />
            <Route path="farmer/edit/:id" element={<ListingFormPage />} />
            <Route path="farmer/listings" element={<ManageListingsPage />} />
          </Route>
          <Route element={<ProtectedRoute roles={['buyer']} />}>
            <Route path="buyer" element={<BuyerDashboard />} />
          </Route>
          <Route element={<ProtectedRoute roles={['admin']} />}>
            <Route path="admin" element={<AdminDashboard />} />
          </Route>
          <Route path="dashboard" element={<Navigate to="/" replace />} />
        </Route>
      </Route>

      <Route element={<PublicLayout />}>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
