import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Hero from './components/home/Hero';
import CategorySection from './components/home/CategorySection';
import HowItWorks from './components/home/HowItWorks';
import FeaturedTechs from './components/home/FeaturedTechs';
import WhyChooseFixmate from './components/home/WhyChooseFixmate';
import TestimonialsSection from './components/home/TestimonialsSection';
import FaqSection from './components/home/FaqSection';
import AiDiagnosisAssistant from './components/diagnosis/AiDiagnosisAssistant';
import TechnicianMarketplace from './components/marketplace/TechnicianMarketplace';
import RepairOrReplaceCalculator from './components/calculator/RepairOrReplaceCalculator';
import DigitalRepairPassportView from './components/passport/DigitalRepairPassportView';
import CustomerDashboard from './components/dashboard/CustomerDashboard';
import TechnicianDashboard from './components/dashboard/TechnicianDashboard';
import AdminDashboard from './components/dashboard/AdminDashboard';
import BookingModal from './components/modals/BookingModal';
import TechnicianProfileModal from './components/modals/TechnicianProfileModal';
import AuthRoleModal from './components/modals/AuthRoleModal';
import NewPassportModal from './components/modals/NewPassportModal';
import Toast from './components/common/Toast';

function AppContent() {
  const { currentView } = useApp();

  return (
    <div className="min-h-screen flex flex-col bg-[#101B2D] text-slate-100 selection:bg-[#1769E0]/30 selection:text-white">
      {/* Navigation */}
      <Navbar />

      {/* Main Body Routing */}
      <main className="flex-1">
        {currentView === 'home' && (
          <>
            <Hero />
            <CategorySection />
            <HowItWorks />
            <FeaturedTechs />
            <WhyChooseFixmate />
            <TestimonialsSection />
            <FaqSection />
          </>
        )}

        {currentView === 'diagnosis' && <AiDiagnosisAssistant />}
        {currentView === 'marketplace' && <TechnicianMarketplace />}
        {currentView === 'calculator' && <RepairOrReplaceCalculator />}
        {currentView === 'passport-detail' && <DigitalRepairPassportView />}
        {currentView === 'customer-dashboard' && <CustomerDashboard />}
        {currentView === 'technician-dashboard' && <TechnicianDashboard />}
        {currentView === 'admin-dashboard' && <AdminDashboard />}
      </main>

      {/* Footer */}
      <Footer />

      {/* Global Modals */}
      <BookingModal />
      <TechnicianProfileModal />
      <AuthRoleModal />
      <NewPassportModal />

      {/* Notifications */}
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
