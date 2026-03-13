import { createBrowserRouter } from 'react-router';
import { Landing } from './pages/Landing';
import { RoleSelection } from './pages/RoleSelection';
import { PhoneLogin } from './pages/auth/PhoneLogin';
import { OTPVerify } from './pages/auth/OTPVerify';
import { Register } from './pages/Register';
import { CustomerDashboard } from './pages/CustomerDashboard';
import { CarrierDashboard } from './pages/CarrierDashboard';
import { CreateOrder } from './pages/CreateOrder';
import { OrdersMarketplace } from './pages/OrdersMarketplace';
import { OrderDetails } from './pages/OrderDetails';
import { OffersComparison } from './pages/OffersComparison';
import { ContactReveal } from './pages/ContactReveal';
import { Notifications } from './pages/Notifications';
import { Chat } from './pages/Chat';
import { Profile } from './pages/Profile';
import { ProtectedRoute } from './components/ProtectedRoute';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Landing,
  },
  {
    path: '/role-selection',
    Component: RoleSelection,
  },
  {
    path: '/login/:role',
    Component: PhoneLogin,
  },
  {
    path: '/register/:role',
    Component: Register,
  },
  {
    path: '/verify-otp/:role',
    Component: OTPVerify,
  },
  {
    path: '/customer/dashboard',
    element: (
      <ProtectedRoute requiredRole="customer">
        <CustomerDashboard />
      </ProtectedRoute>
    ),
  },
  {
    path: '/customer/create-order',
    element: (
      <ProtectedRoute requiredRole="customer">
        <CreateOrder />
      </ProtectedRoute>
    ),
  },
  {
    path: '/customer/offers/:orderId',
    element: (
      <ProtectedRoute requiredRole="customer">
        <OffersComparison />
      </ProtectedRoute>
    ),
  },
  {
    path: '/customer/contact-reveal/:orderId',
    element: (
      <ProtectedRoute requiredRole="customer">
        <ContactReveal />
      </ProtectedRoute>
    ),
  },
  {
    path: '/carrier/dashboard',
    element: (
      <ProtectedRoute requiredRole="carrier">
        <CarrierDashboard />
      </ProtectedRoute>
    ),
  },
  {
    path: '/carrier/marketplace',
    element: (
      <ProtectedRoute requiredRole="carrier">
        <OrdersMarketplace />
      </ProtectedRoute>
    ),
  },
  {
    path: '/order/:orderId',
    element: (
      <ProtectedRoute>
        <OrderDetails />
      </ProtectedRoute>
    ),
  },
  {
    path: '/contact-reveal/:orderId',
    element: (
      <ProtectedRoute>
        <ContactReveal />
      </ProtectedRoute>
    ),
  },
  {
    path: '/notifications',
    element: (
      <ProtectedRoute>
        <Notifications />
      </ProtectedRoute>
    ),
  },
  {
    path: '/chat/:orderId',
    element: (
      <ProtectedRoute>
        <Chat />
      </ProtectedRoute>
    ),
  },
  {
    path: '/profile/:role',
    element: (
      <ProtectedRoute>
        <Profile />
      </ProtectedRoute>
    ),
  },
]);
