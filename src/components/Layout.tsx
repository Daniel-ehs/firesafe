import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Flame, 
  ClipboardCheck, 
  Users, 
  Building2, 
  LogOut, 
  Menu, 
  X,
  Bell,
  User,
  Lightbulb,
  Waves,
  Briefcase,
  BarChart3,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { useAuth } from './AuthContext';
import { cn } from '@/src/lib/utils';
import { Button } from './ui/Button';
import { Select } from './ui/Select';
import { getCompanies } from '../services/firebaseService';
import { Company, UserRole } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  userRole?: string;
  userName?: string;
  companyName?: string;
}

export const Layout = ({ children, userRole, userName, companyName }: LayoutProps) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, profile, selectedCompanyId, setSelectedCompanyId, selectedCompany } = useAuth();
  const [companies, setCompanies] = useState<Company[]>([]);

  React.useEffect(() => {
    const unsubscribe = getCompanies((data) => {
      if (profile?.role === UserRole.MASTER) {
        setCompanies(data);
      } else if (profile?.companyIds) {
        setCompanies(data.filter(c => profile.companyIds.includes(c.id)));
      } else {
        setCompanies([]);
      }
    });
    return () => unsubscribe();
  }, [profile]);

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
    { icon: Flame, label: 'Extintores', path: '/extintores', module: 'extinguishers' },
    { icon: Lightbulb, label: 'Luminárias', path: '/luminarias', module: 'lighting' },
    { icon: Waves, label: 'Hidrantes/Mangueiras', path: '/hidrantes', module: 'hoses' },
    { icon: Briefcase, label: 'Kit 1º Socorros', path: '/primeiros-socorros', module: 'kits' },
    { icon: ClipboardCheck, label: 'Inspeções', path: '/inspecoes' },
    { icon: BarChart3, label: 'Relatórios', path: '/relatorios' },
    { icon: Users, label: 'Usuários', path: '/usuarios', roles: ['master', 'admin'] },
    { icon: Building2, label: 'Empresas', path: '/empresas', roles: ['master', 'admin'] },
  ];

  const filteredMenuItems = menuItems.filter(item => {
    // Role check
    if (item.roles && !item.roles.includes(userRole || 'viewer')) return false;
    
    // Module check for non-master
    if (userRole !== UserRole.MASTER && item.module) {
      return selectedCompany?.enabledModules?.includes(item.module);
    }
    
    return true;
  });

  const handleLogout = async () => {
    try {
      logout();
      navigate('/login');
    } catch (error) {
      console.error('Erro ao sair:', error);
    }
  };

  return (
    <div className="h-screen bg-light flex flex-col overflow-hidden">
      {/* Top Bar - Fixed */}
      <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 md:px-6 fixed top-0 left-0 right-0 z-50 w-full">
        <div className="flex items-center gap-4">
          <button 
            className="md:hidden p-2 text-gray-600"
            onClick={() => setIsSidebarOpen(true)}
          >
            <Menu size={24} />
          </button>
          
          <Link to="/" className="flex items-center gap-3">
            <div className="bg-primary p-2 rounded-lg">
              <Flame className="text-white" size={24} />
            </div>
            <span className="text-xl font-bold tracking-tight text-gray-900 hidden sm:block">FireSafe Manager</span>
          </Link>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-4">
            <div className="w-64">
              <Select 
                options={companies.map(c => ({ value: c.id, label: c.name }))}
                value={selectedCompanyId || ''}
                onChange={(e) => setSelectedCompanyId(e.target.value)}
                placeholder="Selecionar Empresa"
              />
            </div>
            {localStorage.getItem('firesafe_mock_session') && (
              <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-[10px] font-bold uppercase rounded-full border border-amber-200">
                Modo Demo Local
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 md:gap-4">
            <button className="p-2 text-gray-400 hover:text-primary transition-colors relative">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full border-2 border-white"></span>
            </button>
            
            <div className="h-8 w-px bg-gray-200 mx-1 md:mx-2"></div>
            
            <button 
              onClick={handleLogout}
              className="p-2 text-gray-400 hover:text-primary transition-colors flex items-center"
              title="Sair do Sistema"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 pt-16 relative overflow-hidden h-full">
        {/* Sidebar Desktop - Fixed Height */}
        <aside 
          className={cn(
            "hidden md:flex flex-col bg-dark text-white transition-all duration-300 relative z-30 h-full shrink-0",
            isCollapsed ? "w-20" : "w-64"
          )}
        >
          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto overflow-x-hidden [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {filteredMenuItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  title={isCollapsed ? item.label : undefined}
                  className={cn(
                    'flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200 group',
                    isActive 
                      ? 'bg-primary text-white shadow-lg shadow-primary/20' 
                      : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                  )}
                >
                  <item.icon size={20} className={cn("shrink-0", isActive ? "text-white" : "group-hover:text-white")} />
                  {!isCollapsed && <span className="text-[14px] font-medium whitespace-nowrap">{item.label}</span>}
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-gray-800 bg-gray-900/50">
            <div className={cn(
              "flex items-center gap-3",
              isCollapsed ? "justify-center" : "px-2"
            )}>
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold shrink-0 border border-primary/20">
                <User size={20} />
              </div>
              {!isCollapsed && (
                <div className="overflow-hidden">
                  <p className="text-sm font-semibold text-white truncate">
                    {(userName || 'Usuário').split(' ')[0]}
                  </p>
                  <p className="text-xs text-gray-400 capitalize truncate">{userRole || 'Visitante'}</p>
                </div>
              )}
            </div>
          </div>

          {/* Collapse Toggle Button */}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="absolute top-8 -right-3 w-6 h-6 bg-white border border-gray-200 rounded-full flex items-center justify-center text-gray-600 hover:text-primary shadow-md z-40 transition-transform hover:scale-110"
          >
            {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>
        </aside>

        {/* Sidebar Mobile Overlay */}
        {isSidebarOpen && (
          <div 
            className="fixed inset-0 bg-black/50 z-40 md:hidden"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        {/* Sidebar Mobile */}
        <aside className={cn(
          "fixed inset-y-0 left-0 w-64 bg-dark text-white z-50 transform transition-transform duration-300 md:hidden",
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}>
          <div className="p-6 flex items-center justify-between border-b border-gray-800">
            <div className="flex items-center gap-3">
              <div className="bg-primary p-2 rounded-lg">
                <Flame className="text-white" size={24} />
              </div>
              <span className="text-xl font-bold tracking-tight">FireSafe</span>
            </div>
            <button onClick={() => setIsSidebarOpen(false)} className="p-1 hover:bg-gray-800 rounded-lg">
              <X size={24} />
            </button>
          </div>

          <nav className="px-4 py-4 space-y-1">
            {filteredMenuItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsSidebarOpen(false)}
                  className={cn(
                    'flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors',
                    isActive 
                      ? 'bg-primary text-white shadow-lg shadow-primary/20' 
                      : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                  )}
                >
                  <item.icon size={20} />
                  <span className="text-[14px] font-medium">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-gray-800 absolute bottom-0 w-full bg-gray-900/50">
            <div className="flex items-center gap-3 px-2">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold shrink-0 border border-primary/20">
                <User size={20} />
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-semibold text-white truncate">
                  {(userName || 'Usuário').split(' ')[0]}
                </p>
                <p className="text-xs text-gray-400 capitalize truncate">{userRole || 'Visitante'}</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto bg-light">
          <div className="p-4 md:p-8 max-w-[1600px] mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};
