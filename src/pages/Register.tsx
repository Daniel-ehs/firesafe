import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Flame, Mail, Lock, User, Building2, ArrowRight } from 'lucide-react';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { Button } from '@/src/components/ui/Button';
import { Input } from '@/src/components/ui/Input';
import { Card } from '@/src/components/ui/Card';
import { UserRole } from '../types';

export const Register = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const displayName = formData.get('displayName') as string;
    const companyName = formData.get('companyName') as string;

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await updateProfile(user, { displayName });

      // Create company
      const companyId = Math.random().toString(36).substring(2, 15);
      await setDoc(doc(db, 'companies', companyId), {
        name: companyName,
        createdAt: Date.now()
      });

      // Create user profile
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        email,
        displayName,
        role: UserRole.ADMIN, // First user of company is Admin
        companyIds: [companyId],
        createdAt: Date.now()
      });

      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Erro ao criar conta.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark via-gray-900 to-primary/20 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-secondary/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-4 bg-primary/20 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl mb-4">
            <Flame className="text-primary" size={40} />
          </div>
          <h1 className="text-4xl font-bold text-white tracking-tight drop-shadow-sm">Criar Conta</h1>
          <p className="text-gray-400 mt-2 font-medium">Comece a gerenciar seus equipamentos hoje.</p>
        </div>

        <div className="p-8 bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl rounded-[2rem] overflow-hidden">
          <form onSubmit={handleRegister} className="space-y-4">
            {error && <div className="p-3 bg-danger/20 text-white text-sm rounded-xl border border-danger/30 backdrop-blur-sm">{error}</div>}
            
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-gray-200 ml-1">Nome Completo</label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <User size={18} />
                </div>
                <input 
                  name="displayName"
                  placeholder="Seu nome" 
                  required
                  className="w-full pl-10 pr-4 h-12 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-gray-500 focus:ring-2 focus:ring-primary/30 focus:border-primary/50 outline-none transition-all"
                />
              </div>
            </div>
            
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-gray-200 ml-1">Nome da Empresa</label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <Building2 size={18} />
                </div>
                <input 
                  name="companyName"
                  placeholder="Sua empresa" 
                  required
                  className="w-full pl-10 pr-4 h-12 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-gray-500 focus:ring-2 focus:ring-primary/30 focus:border-primary/50 outline-none transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-gray-200 ml-1">E-mail</label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <Mail size={18} />
                </div>
                <input 
                  name="email"
                  placeholder="seu@email.com" 
                  type="email" 
                  required
                  className="w-full pl-10 pr-4 h-12 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-gray-500 focus:ring-2 focus:ring-primary/30 focus:border-primary/50 outline-none transition-all"
                />
              </div>
            </div>
            
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-gray-200 ml-1">Senha</label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <Lock size={18} />
                </div>
                <input 
                  name="password"
                  placeholder="••••••••" 
                  type="password" 
                  required
                  className="w-full pl-10 pr-4 h-12 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-gray-500 focus:ring-2 focus:ring-primary/30 focus:border-primary/50 outline-none transition-all"
                />
              </div>
            </div>

            <Button type="submit" className="w-full h-12 text-lg font-bold mt-4 shadow-lg shadow-primary/20" isLoading={isLoading}>
              Criar Conta
              <ArrowRight size={20} className="ml-2" />
            </Button>
          </form>

          <div className="mt-8 pt-8 border-t border-white/10 text-center">
            <p className="text-sm text-gray-300">
              Já tem uma conta?{' '}
              <Link to="/login" className="font-semibold text-primary hover:text-primary/80 transition-colors">
                Fazer Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
