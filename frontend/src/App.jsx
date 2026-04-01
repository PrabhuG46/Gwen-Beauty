import { Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Layout from './components/Layout';
import AdminLayout from './admin/AdminLayout';
import HomePage from './pages/HomePage';
import ProductsPage from './pages/ProductsPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import ProfilePage from './pages/ProfilePage';
import CommunityFeed from './pages/CommunityFeed';

export default function App() {
  return (
    <AppProvider>
      <Routes>
        {/* Admin routes */}
        <Route path="/admin" element={<AdminLayout />} />
        <Route path="/admin/*" element={<AdminLayout />} />

        {/* Main storefront */}
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/community" element={<CommunityFeed />} />
          {/* Redirect all auth-related paths to the unified Profile page */}
          <Route path="/auth" element={<Navigate to="/profile" replace />} />
          <Route path="/forgot-password" element={<Navigate to="/profile" replace />} />
          <Route path="/verify-otp" element={<Navigate to="/profile" replace />} />
          <Route path="/reset-password" element={<Navigate to="/profile" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </AppProvider>
  );
}
