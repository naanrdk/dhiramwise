import React, { useState, useEffect } from 'react';
import { Card, Input, Button } from './UI';
import { CalculatorType } from '../types';
import { CheckCircle2, ShieldCheck, TrendingUp, LogIn } from 'lucide-react';
import { useAuth, handleFirestoreError, OperationType } from '../context/AuthContext';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

interface LeadFormProps {
  calculatorType: CalculatorType;
  title?: string;
  description?: string;
  ctaText?: string;
}

export const LeadForm: React.FC<LeadFormProps> = ({ 
  calculatorType, 
  title = "Get Expert Financial Advice", 
  description = "Connect with top UAE financial advisors to optimize your finances.",
  ctaText = "Get Free Consultation"
}) => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    salaryRange: '10k-20k',
    intent: 'general'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        name: user.name || '',
        email: user.email || '',
      }));
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const path = 'leads';
    try {
      await addDoc(collection(db, path), {
        ...formData,
        calculatorType,
        userId: user?.id || null,
        status: 'new',
        createdAt: serverTimestamp(),
      });
      setIsSuccess(true);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <Card className="bg-green-50 border-green-100 text-center py-12">
        <div className="flex justify-center mb-4">
          <CheckCircle2 className="text-green-500 w-16 h-16" />
        </div>
        <h3 className="text-2xl font-bold text-green-800 mb-2">Thank You!</h3>
        <p className="text-green-700 max-w-md mx-auto">
          One of our expert advisors will contact you shortly to discuss your {calculatorType.replace('-', ' ')} options.
        </p>
      </Card>
    );
  }

  return (
    <Card className="bg-slate-50 border-slate-200 overflow-hidden relative">
      <div className="absolute top-0 right-0 p-4 opacity-10">
        <TrendingUp size={120} />
      </div>
      
      <div className="relative z-10">
        <div className="flex items-center gap-2 text-blue-600 font-semibold text-sm mb-2 uppercase tracking-wider">
          <ShieldCheck size={16} />
          <span>Trusted by 10,000+ UAE Residents</span>
        </div>
        <h3 className="text-2xl font-bold text-slate-800 mb-2">{title}</h3>
        <p className="text-slate-600 mb-8 max-w-lg">{description}</p>

        {!user && (
          <div className="mb-6 p-3 bg-white border border-blue-100 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <LogIn size={16} className="text-blue-600" />
              <span>Sign in to pre-fill your details</span>
            </div>
            <Button variant="outline" size="sm" className="h-8 text-xs">Sign In</Button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input 
            label="Full Name" 
            placeholder="John Doe" 
            required 
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            disabled={!!user}
          />
          <Input 
            label="Email Address" 
            type="email" 
            placeholder="john@example.com" 
            required 
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            disabled={!!user}
          />
          <Input 
            label="Phone Number" 
            type="tel" 
            placeholder="+971 50 123 4567" 
            required 
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          />
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-600">Monthly Salary Range</label>
            <select 
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all bg-white"
              value={formData.salaryRange}
              onChange={(e) => setFormData({ ...formData, salaryRange: e.target.value })}
            >
              <option value="<10k">Below AED 10,000</option>
              <option value="10k-20k">AED 10,000 - 20,000</option>
              <option value="20k-40k">AED 20,000 - 40,000</option>
              <option value="40k-60k">AED 40,000 - 60,000</option>
              <option value=">60k">Above AED 60,000</option>
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-600">Financial Intent</label>
            <select 
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all bg-white"
              value={formData.intent}
              onChange={(e) => setFormData({ ...formData, intent: e.target.value })}
            >
              <option value="general">General Advice</option>
              <option value="buy home">Buying a Home</option>
              <option value="buy car">Buying a Car</option>
              <option value="savings">Savings Plan</option>
              <option value="credit card">Credit Card</option>
            </select>
          </div>
          <div className="md:col-span-2 mt-4">
            <Button type="submit" isLoading={isSubmitting} className="w-full" size="lg">
              {ctaText}
            </Button>
            <p className="text-center text-xs text-slate-400 mt-4">
              By clicking, you agree to our Terms of Service and Privacy Policy. Your data is secure.
            </p>
          </div>
        </form>
      </div>
    </Card>
  );
};
