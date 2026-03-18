import React from 'react';
import { AppProvider, useApp } from './AppContext.jsx';
import { PAGES } from './constants.js';

import WelcomePage from './pages/WelcomePage.jsx';
import PhoneEntryPage from './pages/PhoneEntryPage.jsx';
import RegistrationPage from './pages/RegistrationPage.jsx';
import HubPage from './pages/HubPage.jsx';
import SessionPage from './pages/SessionPage.jsx';
import OrderFoodPage from './pages/OrderFoodPage.jsx';
import MyOrdersPage from './pages/MyOrdersPage.jsx';
import MyStampsPage from './pages/MyStampsPage.jsx';
import CommunityPage from './pages/CommunityPage.jsx';
import FeedbackPage from './pages/FeedbackPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import StaffLoginPage from './pages/StaffLoginPage.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';

function Router() {
  const { state } = useApp();
  const page = state.currentPage;

  switch (page) {
    case PAGES.WELCOME:       return <WelcomePage />;
    case PAGES.PHONE_ENTRY:   return <PhoneEntryPage />;
    case PAGES.REGISTRATION:  return <RegistrationPage />;
    case PAGES.HUB:           return <HubPage />;
    case PAGES.SESSION:       return <SessionPage />;
    case PAGES.ORDER_FOOD:    return <OrderFoodPage />;
    case PAGES.MY_ORDERS:     return <MyOrdersPage />;
    case PAGES.MY_STAMPS:     return <MyStampsPage />;
    case PAGES.COMMUNITY:     return <CommunityPage />;
    case PAGES.FEEDBACK:      return <FeedbackPage />;
    case PAGES.PROFILE:       return <ProfilePage />;
    case PAGES.STAFF_LOGIN:   return <StaffLoginPage />;
    case PAGES.ADMIN:         return <AdminDashboard />;
    default:                  return <WelcomePage />;
  }
}

export default function App() {
  return (
    <AppProvider>
      <Router />
    </AppProvider>
  );
}
