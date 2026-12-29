import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { SiteSettingsProvider } from './context/SiteSettingsContext';
import ScrollToTop from './components/common/ScrollToTop';
import PublicLayout from './components/layout/PublicLayout';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import FleetPage from './pages/FleetPage';
import FleetDetailsPage from './pages/FleetDetailsPage';
import PackagesPage from './pages/PackagesPage';
import PackageDetailsPage from './pages/PackageDetailsPage';
import RoutesPage from './pages/RoutesPage';
import DriveWithUsPage from './pages/DriveWithUsPage';
import GalleryPage from './pages/GalleryPage';
import ContactPage from './pages/ContactPage';
import BookingStatusPage from './pages/BookingStatusPage';
import { TermsPage, PrivacyPage } from './pages/LegalPages';

import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminLayout from './components/admin/AdminLayout';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminHomepageLogoPage from './pages/admin/AdminHomepageLogoPage';
import { AdminBookingsPage, AdminPaymentsPage } from './pages/admin/AdminBookingsPaymentsPages';
import { AdminVehiclesPage, AdminCategoriesPage, AdminPricingPage } from './pages/admin/AdminFleetPricingPages';
import { AdminRoutesPage, AdminPackagesPage, AdminDestinationsPage, AdminGalleryPage } from './pages/admin/AdminCatalogPages';
import { AdminEnquiriesPage, AdminReviewsPage, AdminBannersPage, AdminOffersPage } from './pages/admin/AdminEngagementPages';
import { AdminSeoPage, AdminNotificationsPage, AdminProfilePage } from './pages/admin/AdminSystemPages';

export default function App() {
  return (
    <SiteSettingsProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          {/* Public Routes */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/fleet" element={<FleetPage />} />
            <Route path="/fleet/:slug" element={<FleetDetailsPage />} />
            <Route path="/packages" element={<PackagesPage />} />
            <Route path="/packages/:slug" element={<PackageDetailsPage />} />
            <Route path="/routes" element={<RoutesPage />} />
            <Route path="/drive-with-us" element={<DriveWithUsPage />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/booking-status" element={<BookingStatusPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
          </Route>

          {/* Admin Auth & Protected Panel */}
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="bookings" element={<AdminBookingsPage />} />
            <Route path="payments" element={<AdminPaymentsPage />} />
            <Route path="vehicles" element={<AdminVehiclesPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
            <Route path="pricing" element={<AdminPricingPage />} />
            <Route path="routes" element={<AdminRoutesPage />} />
            <Route path="packages" element={<AdminPackagesPage />} />
            <Route path="destinations" element={<AdminDestinationsPage />} />
            <Route path="gallery" element={<AdminGalleryPage />} />
            <Route path="enquiries" element={<AdminEnquiriesPage />} />
            <Route path="reviews" element={<AdminReviewsPage />} />
            <Route path="homepage" element={<AdminHomepageLogoPage />} />
            <Route path="banners" element={<AdminBannersPage />} />
            <Route path="offers" element={<AdminOffersPage />} />
            <Route path="seo" element={<AdminSeoPage />} />
            <Route path="notifications" element={<AdminNotificationsPage />} />
            <Route path="profile" element={<AdminProfilePage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </SiteSettingsProvider>
  );
}
