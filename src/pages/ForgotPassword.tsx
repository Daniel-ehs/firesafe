import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Flame, Mail, ArrowLeft, ArrowRight } from 'lucide-react';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../firebase';
import { Button } from '@/src/components/ui/Button';
import { Input } from '@/src/components/ui/Input';
import { Card } from '@/src/components/ui/Card';

export const ForgotPassword = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleResetPassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;

    try {
      await sendPasswordResetEmail(auth, email);
      setSuccess(true);
    } catch (err: any) {
      setError(err.message || 'Erro ao enviar e-mail de recuperação.');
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
          <h1 className="text-4xl font-bold text-white tracking-tight drop-shadow-sm">Recuperar Senha</h1>
          <p className="text-gray-400 mt-2 font-medium">Enviaremos um link de recuperação para seu e-mail.</p>
        </div>

        <div className="p-8 bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl rounded-[2rem] overflow-hidden">
          {success ? (
            <div className="text-center space-y-6">
              <div className="p-4 bg-success/20 text-white rounded-xl border border-success/30 backdrop-blur-sm">
                <p className="font-bold">E-mail enviado com sucesso!</p>
                <p className="text-sm mt-1 text-gray-300">Verifique sua caixa de entrada e siga as instruções.</p>
              </div>
              <Button onClick={() => navigate('/login')} className="w-full h-12 font-bold">
                Voltar para Login
              </Button>
            </div>
          ) : (
            <form onSubmit={handleResetPassword} className="space-y-6">
              {error && <div className="p-3 bg-danger/20 text-white text-sm rounded-xl border border-danger/30 backdrop-blur-sm">{error}</div>}
              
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

              <Button type="submit" className="w-full h-12 text-lg font-bold shadow-lg shadow-primary/20" isLoading={isLoading}>
                Enviar Link
                <ArrowRight size={20} className="ml-2" />
              </Button>

              <Link to="/login" className="flex items-center justify-center gap-2 text-sm font-medium text-gray-400 hover:text-white transition-colors">
                <ArrowLeft size={16} />
                Voltar para Login
              </Link>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
