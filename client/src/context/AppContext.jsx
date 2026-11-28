import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  fetchHealth,
  fetchCategories,
  fetchTechnicians,
  fetchBookings,
  fetchPassports,
  fetchDiagnosisHistory,
  fetchUserProfile,
  updateUserProfile,
  setApiDemoRole,
  getDemoRole
} from '../services/api';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  // Navigation view
  const [currentView, setCurrentView] = useState('home'); // home, diagnosis, marketplace, calculator, customer-dashboard, technician-dashboard, admin-dashboard, passport-detail

  // User and Role state (synchronized with demo RBAC)
  const [userRole, setUserRole] = useState(() => getDemoRole()); // customer, technician, admin, guest
  const [currentUser, setCurrentUser] = useState({
    id: 'cust-1',
    name: 'Alex Rivera',
    email: 'alex.rivera@example.com',
    phone: '+1 (555) 234-8971',
    address: '742 Evergreen Terrace, Suite 4B',
    city: 'San Francisco, CA 94107',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
    preferredServiceMode: 'Doorstep On-Site Service',
    notifySms: true,
    notifyEmail: true,
    notifyWhatsapp: false
  });

  // Loaded data
  const [categories, setCategories] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [passports, setPassports] = useState([]);
  const [diagnoses, setDiagnoses] = useState([]);
  const [apiHealth, setApiHealth] = useState(null);
  const [loading, setLoading] = useState(true);

  // Active flow state
  const [activeDiagnosis, setActiveDiagnosis] = useState(null);
  const [diagnosisPrefill, setDiagnosisPrefill] = useState(null);
  const [selectedTechnician, setSelectedTechnician] = useState(null);
  const [selectedPassport, setSelectedPassport] = useState(null);

  // Modals
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isNewPassportModalOpen, setIsNewPassportModalOpen] = useState(false);

  // Toast
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
    setTimeout(() => {
      setToast(prev => (prev?.message === message ? null : prev));
    }, 4500);
  }, []);

  const hideToast = useCallback(() => {
    setToast(null);
  }, []);

  // Fetch initial data
  const loadInitialData = useCallback(async () => {
    try {
      setLoading(true);
      const [health, cats, techs, bks, pss, diags, userProf] = await Promise.all([
        fetchHealth(),
        fetchCategories(),
        fetchTechnicians(),
        fetchBookings(),
        fetchPassports(),
        fetchDiagnosisHistory(),
        fetchUserProfile()
      ]);
      setApiHealth(health);
      setCategories(cats);
      setTechnicians(techs);
      setBookings(bks);
      setPassports(pss);
      setDiagnoses(diags || []);
      if (userProf && userRole === 'customer') {
        setCurrentUser(prev => ({ ...prev, ...userProf }));
      }
    } catch (err) {
      console.error('Data initialization error:', err);
    } finally {
      setLoading(false);
    }
  }, [userRole]);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  // Role switching
  const switchRole = useCallback((newRole) => {
    setUserRole(newRole);
    setApiDemoRole(newRole);
    if (typeof window !== 'undefined') {
      localStorage.setItem('fixmate_demo_role', newRole);
    }
    if (newRole === 'customer') {
      setCurrentUser(prev => ({
        id: 'cust-1',
        name: 'Alex Rivera',
        email: 'alex.rivera@example.com',
        phone: '+1 (555) 234-8971',
        address: '742 Evergreen Terrace, Suite 4B',
        city: 'San Francisco, CA 94107',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
        preferredServiceMode: 'Doorstep On-Site Service',
        notifySms: true,
        notifyEmail: true,
        notifyWhatsapp: false,
        ...prev
      }));
      showToast('Switched to Customer persona (Alex Rivera)', 'info');
      if (currentView === 'technician-dashboard' || currentView === 'admin-dashboard') {
        setCurrentView('customer-dashboard');
      }
    } else if (newRole === 'technician') {
      const techUser = technicians[0] || {
        id: 'tech-1',
        name: 'Marcus Vance',
        specialization: 'Apple Certified & Micro-soldering Master',
        experience: '9+ Years',
        rating: 4.96,
        reviewCount: 238,
        completedJobs: 1420,
        earningsTotal: '$68,400',
        pendingEscrow: '$945.00',
        serviceLocation: 'San Francisco & Bay Area',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'
      };
      setCurrentUser(techUser);
      showToast(`Switched to Technician persona (${techUser.name})`, 'info');
      if (currentView === 'customer-dashboard' || currentView === 'admin-dashboard') {
        setCurrentView('technician-dashboard');
      }
    } else if (newRole === 'admin') {
      setCurrentUser({
        id: 'admin-1',
        name: 'Sarah Connor',
        roleTitle: 'FIXMATE Lead Operations Administrator',
        email: 'ops@fixmate.pro'
      });
      showToast('Switched to Platform Administrator persona', 'info');
      if (currentView === 'customer-dashboard' || currentView === 'technician-dashboard') {
        setCurrentView('admin-dashboard');
      }
    } else {
      setCurrentUser(null);
      showToast('Viewing as Guest', 'info');
    }
  }, [technicians, showToast, currentView]);

  const updateProfile = useCallback(async (newProfileData) => {
    try {
      const updated = await updateUserProfile(newProfileData);
      setCurrentUser(prev => ({ ...prev, ...updated }));
      showToast('Profile and settings updated successfully!', 'success');
      return updated;
    } catch (err) {
      setCurrentUser(prev => ({ ...prev, ...newProfileData }));
      showToast('Profile updated locally.', 'info');
      return newProfileData;
    }
  }, [showToast]);

  const addDiagnosisToList = useCallback((newDiag) => {
    setDiagnoses(prev => [newDiag, ...prev]);
  }, []);

  // Actions
  const startDiagnosisWithPreset = useCallback((category, model = '', issue = '') => {
    setDiagnosisPrefill({ category, model, issue });
    setCurrentView('diagnosis');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openBookingForTechnician = useCallback((technician, diagnosisData = null) => {
    setSelectedTechnician(technician);
    if (diagnosisData) {
      setActiveDiagnosis(diagnosisData);
    }
    setIsBookingModalOpen(true);
  }, []);

  const openTechnicianProfile = useCallback((technician) => {
    setSelectedTechnician(technician);
    setIsProfileModalOpen(true);
  }, []);

  const viewPassportDetail = useCallback((passport) => {
    setSelectedPassport(passport);
    setCurrentView('passport-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const addBookingToList = useCallback((newBooking) => {
    setBookings(prev => [newBooking, ...prev]);
    showToast(`Demo Booking ${newBooking.id} created! (Simulated Escrow Authorization - $0 Charged)`, 'success');
  }, [showToast]);

  const addPassportToList = useCallback((newPassport) => {
    setPassports(prev => [newPassport, ...prev]);
    showToast(`Device ${newPassport.deviceName} enrolled in Repair Passport!`, 'success');
  }, [showToast]);

  const value = {
    currentView,
    setCurrentView,
    userRole,
    setUserRole,
    currentUser,
    setCurrentUser,
    switchRole,
    categories,
    technicians,
    setTechnicians,
    bookings,
    setBookings,
    passports,
    setPassports,
    apiHealth,
    loading,
    activeDiagnosis,
    setActiveDiagnosis,
    diagnosisPrefill,
    setDiagnosisPrefill,
    selectedTechnician,
    setSelectedTechnician,
    selectedPassport,
    setSelectedPassport,
    isBookingModalOpen,
    setIsBookingModalOpen,
    isProfileModalOpen,
    setIsProfileModalOpen,
    isAuthModalOpen,
    setIsAuthModalOpen,
    isNewPassportModalOpen,
    setIsNewPassportModalOpen,
    toast,
    showToast,
    hideToast,
    startDiagnosisWithPreset,
    openBookingForTechnician,
    openTechnicianProfile,
    viewPassportDetail,
    addBookingToList,
    addPassportToList,
    diagnoses,
    setDiagnoses,
    addDiagnosisToList,
    updateProfile,
    refreshData: loadInitialData
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
