import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '../firebase';
import { getUserProfile, getCompanies } from '../services/firebaseService';
import { UserProfile, Company, UserRole } from '../types';

interface AuthContextType {
  user: any | null;
  profile: UserProfile | null;
  loading: boolean;
  isAuthReady: boolean;
  logout: () => void;
  selectedCompanyId: string | null;
  setSelectedCompanyId: (id: string | null) => void;
  selectedCompany: Company | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(localStorage.getItem('firesafe_selected_company'));
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [companies, setCompanies] = useState<Company[]>([]);

  const logout = () => {
    localStorage.removeItem('firesafe_mock_session');
    localStorage.removeItem('firesafe_selected_company');
    auth.signOut();
    setUser(null);
    setProfile(null);
    setSelectedCompanyId(null);
    setSelectedCompany(null);
  };

  useEffect(() => {
    // Check for mock session first
    const mockSession = localStorage.getItem('firesafe_mock_session');
    let hasMock = false;
    if (mockSession) {
      try {
        const { user: mUser, profile: mProfile } = JSON.parse(mockSession);
        setUser(mUser);
        setProfile(mProfile);
        setLoading(false);
        setIsAuthReady(true);
        hasMock = true;
      } catch (e) {
        localStorage.removeItem('firesafe_mock_session');
      }
    }

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      // Only update if we don't have a mock session OR if we have a real user
      if (currentUser || !hasMock) {
        setUser(currentUser);
        if (currentUser) {
          const userProfile = await getUserProfile(currentUser.uid);
          setProfile(userProfile);
        } else {
          setProfile(null);
        }
        setLoading(false);
        setIsAuthReady(true);
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (isAuthReady && user) {
      // If user is master email, they can see all companies even without a profile
      const isMasterEmail = user.email === 'Dani.dk.santos@gmail.com';
      
      // Wait for profile unless it's the master email
      if (!profile && !isMasterEmail) return;

      const companyIds = profile?.role === UserRole.MASTER || isMasterEmail ? undefined : profile?.companyIds;

      const unsubscribe = getCompanies((data) => {
        setCompanies(data);
        
        // If no company selected, select the first one
        if (data.length > 0 && !selectedCompanyId) {
          setSelectedCompanyId(data[0].id);
        }
      }, companyIds);
      return () => unsubscribe();
    } else if (isAuthReady && !user) {
      setCompanies([]);
      setSelectedCompany(null);
    }
  }, [isAuthReady, user, profile, selectedCompanyId]);

  useEffect(() => {
    if (selectedCompanyId) {
      localStorage.setItem('firesafe_selected_company', selectedCompanyId);
      const company = companies.find(c => c.id === selectedCompanyId);
      if (company) {
        setSelectedCompany(company);
      }
    } else {
      setSelectedCompany(null);
    }
  }, [selectedCompanyId, companies]);

  return (
    <AuthContext.Provider value={{ 
      user, 
      profile, 
      loading, 
      isAuthReady, 
      logout,
      selectedCompanyId,
      setSelectedCompanyId,
      selectedCompany
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
