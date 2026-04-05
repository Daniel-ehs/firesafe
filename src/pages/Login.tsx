import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Flame, Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { 
  signInWithEmailAndPassword, 
  signInWithPopup,
  GoogleAuthProvider,
  signInAnonymously
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { UserRole } from '../types';
import { seedMockData } from '../services/firebaseService';
import { Button } from '@/src/components/ui/Button';
import { Input } from '@/src/components/ui/Input';
import { Card } from '@/src/components/ui/Card';

export const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isDirectLoading, setIsDirectLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate('/');
    } catch (err: any) {
      if (err.code === 'auth/operation-not-allowed') {
        setError('O login por e-mail está desativado. Use o botão "Entrar com Google" abaixo.');
      } else {
        setError('Erro ao fazer login. Verifique suas credenciais.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setIsGoogleLoading(true);
    
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      // Check if user profile exists
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      
      if (!userDoc.exists()) {
        // First time login - Create a demo environment for this user
        const companyId = `company-${user.uid.substring(0, 8)}`;
        
        // Create company
        await setDoc(doc(db, 'companies', companyId), {
          name: `Empresa de ${user.displayName || 'Usuário'}`,
          createdAt: Date.now()
        });

        // Create user profile
        await setDoc(doc(db, 'users', user.uid), {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName || 'Usuário Google',
          role: UserRole.MASTER,
          companyIds: [companyId],
          createdAt: Date.now()
        });
      }

      navigate('/');
    } catch (err: any) {
      console.error('Erro no Google Login:', err);
      setError('Erro ao entrar com Google: ' + (err.message || 'Erro desconhecido'));
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleDirectAccess = () => {
    setError('');
    setIsDirectLoading(true);
    
    try {
      // Seed mock data first
      seedMockData();

      // Create a mock session to bypass Firebase Auth restrictions
      const mockUser = {
        uid: 'mock-user-123',
        email: 'convidado@firesafe.com',
        displayName: 'Usuário de Teste (Demo)',
        isAnonymous: true
      };
      
      const mockProfile = {
        uid: 'mock-user-123',
        email: 'convidado@firesafe.com',
        displayName: 'Usuário de Teste (Demo)',
        role: UserRole.MASTER,
        companyIds: ['demo-company-1'],
        createdAt: Date.now()
      };

      // Save to localStorage for the AuthProvider to pick up
      localStorage.setItem('firesafe_mock_session', JSON.stringify({ 
        user: mockUser, 
        profile: mockProfile 
      }));

      // Force a reload to ensure all contexts are updated
      window.location.href = '/';
    } catch (err: any) {
      console.error('Erro no Acesso Direto:', err);
      setError('Erro ao iniciar modo demo local.');
    } finally {
      setIsDirectLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-600 via-primary to-blue-700 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-white/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-white/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      <div className="w-full max-w-md relative z-10">
        <div className="p-8 bg-white/95 backdrop-blur-xl border border-white/20 shadow-2xl rounded-[2.5rem] overflow-hidden">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center p-4 bg-primary/10 rounded-2xl mb-4">
              <Flame className="text-primary" size={40} />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 tracking-tight">FireSafe Manager</h1>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            {error && <div className="p-3 bg-danger/20 text-white text-sm rounded-xl border border-danger/30 backdrop-blur-sm">{error}</div>}
            
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-gray-700 ml-1">E-mail</label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <Mail size={18} />
                  </div>
                  <input 
                    name="email"
                    placeholder="seu@email.com" 
                    type="email" 
                    required
                    className="w-full pl-10 pr-4 h-12 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder:text-gray-400 focus:ring-2 focus:ring-primary/30 focus:border-primary/50 outline-none transition-all"
                  />
                </div>
              </div>
              <div className="space-y-1.5 relative">
                <label className="text-sm font-medium text-gray-700 ml-1">Senha</label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <Lock size={18} />
                  </div>
                  <input 
                    name="password"
                    placeholder="••••••••" 
                    type={showPassword ? 'text' : 'password'} 
                    required
                    className="w-full pl-10 pr-10 h-12 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder:text-gray-400 focus:ring-2 focus:ring-primary/30 focus:border-primary/50 outline-none transition-all"
                  />
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer group">
                <input type="checkbox" className="w-4 h-4 rounded border-gray-300 bg-gray-50 text-primary focus:ring-primary/20" />
                <span className="text-sm text-gray-600 group-hover:text-gray-900 transition-colors">Lembrar de mim</span>
              </label>
              <Link to="/recuperar-senha" title="Recuperar Senha" className="text-sm font-medium text-primary hover:text-primary/80 transition-colors">
                Esqueceu a senha?
              </Link>
            </div>

            <div className="space-y-3 pt-2">
              <Button type="submit" className="w-full h-12 text-lg font-bold shadow-lg shadow-primary/20" isLoading={isLoading}>
                Entrar no Sistema
                <ArrowRight size={20} className="ml-2" />
              </Button>
            </div>
          </form>

          <div className="mt-8 pt-8 border-t border-gray-100 text-center">
            <p className="text-sm text-gray-600">
              Não tem uma conta?{' '}
              <Link to="/registro" className="font-semibold text-primary hover:text-primary/80 transition-colors">
                Solicite acesso agora
              </Link>
            </p>
          </div>
        </div>

        <p className="text-center text-xs text-gray-500 mt-8">
          &copy; 2026 FireSafe Manager. Todos os direitos reservados.
        </p>
      </div>
    </div>
  );
};
