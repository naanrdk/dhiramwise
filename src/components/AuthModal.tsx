import React, { useState } from 'react';
import { Card, Button } from './UI';
import { useAuth } from '../context/AuthContext';
import { LogIn, ShieldCheck, X } from 'lucide-react';

export const AuthModal: React.FC<{ onClose: () => void; initialMode?: 'login' | 'signup' }> = ({ onClose }) => {
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setError('');
    try {
      await login();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to sign in with Google');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
      <Card className="w-full max-w-md relative overflow-hidden">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600">
          <X size={20} />
        </button>

        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-50 text-blue-600 rounded-xl mb-4">
            <LogIn size={24} />
          </div>
          <h2 className="text-2xl font-bold text-slate-800">Welcome to DirhamWise</h2>
          <p className="text-slate-500 text-sm mt-1">
            Join 10,000+ UAE residents making smarter financial decisions.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-lg text-sm mb-6 bg-red-50 text-red-700">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <Button 
            onClick={handleGoogleLogin} 
            className="w-full flex items-center justify-center gap-3" 
            size="lg" 
            isLoading={isLoading}
          >
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5" />
            Continue with Google
          </Button>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-center gap-2 text-xs text-slate-400">
          <ShieldCheck size={14} />
          <span>Secure, encrypted authentication</span>
        </div>
      </Card>
    </div>
  );
};
