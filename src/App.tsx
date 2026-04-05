import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calculator, 
  Wallet, 
  Home, 
  Briefcase, 
  Car, 
  CreditCard, 
  PiggyBank, 
  LayoutDashboard, 
  ShieldCheck, 
  Menu, 
  X, 
  ChevronRight,
  TrendingUp,
  Users,
  Settings,
  LogOut,
  Bell,
  LogIn,
  UserPlus
} from 'lucide-react';
import { Button, Card } from './components/UI';
import { MortgageCalculator } from './calculators/MortgageCalculator';
import { SalaryCalculator } from './calculators/SalaryCalculator';
import { GratuityCalculator } from './calculators/GratuityCalculator';
import { RentAffordabilityCalculator } from './calculators/RentAffordabilityCalculator';
import { AdminPanel } from './components/AdminPanel';
import { UserDashboard } from './components/UserDashboard';
import { AuthModal } from './components/AuthModal';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CalculatorType } from './types';

function AppContent() {
  const [activeTab, setActiveTab] = useState<CalculatorType | 'dashboard' | 'admin' | 'home'>('home');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const { user, logout, isLoading } = useAuth();

  const calculators = [
    { id: 'salary', name: 'Salary Calculator', icon: Wallet, color: 'bg-blue-50 text-blue-600' },
    { id: 'gratuity', name: 'Gratuity Calculator', icon: Briefcase, color: 'bg-indigo-50 text-indigo-600' },
    { id: 'mortgage', name: 'Mortgage Calculator', icon: Home, color: 'bg-emerald-50 text-emerald-600' },
    { id: 'rent', name: 'Rent Affordability', icon: Calculator, color: 'bg-amber-50 text-amber-600' },
    { id: 'car-loan', name: 'Car Loan Calculator', icon: Car, color: 'bg-rose-50 text-rose-600' },
    { id: 'credit-card', name: 'Credit Card Interest', icon: CreditCard, color: 'bg-purple-50 text-purple-600' },
    { id: 'savings', name: 'Savings Goal', icon: PiggyBank, color: 'bg-cyan-50 text-cyan-600' },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return (
          <div className="space-y-12">
            <header className="text-center max-w-3xl mx-auto space-y-4">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-2 px-4 py-1.5 bg-blue-50 text-blue-600 rounded-full text-sm font-bold uppercase tracking-wider"
              >
                <ShieldCheck size={16} />
                UAE's #1 Financial Planning Platform
              </motion.div>
              <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-5xl font-extrabold text-slate-900 tracking-tight"
              >
                Master Your Finances in the <span className="text-blue-600">UAE</span>
              </motion.h1>
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-xl text-slate-600"
              >
                Accurate, UAE-specific calculators to help you plan your salary, mortgage, gratuity, and more.
              </motion.p>
              {!user && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="flex gap-4 justify-center mt-8"
                >
                  <Button size="lg" onClick={() => { setAuthMode('signup'); setIsAuthModalOpen(true); }}>Get Started Free</Button>
                  <Button variant="outline" size="lg" onClick={() => { setAuthMode('login'); setIsAuthModalOpen(true); }}>Sign In</Button>
                </motion.div>
              )}
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {calculators.map((calc, i) => (
                <motion.div
                  key={calc.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                  whileHover={{ y: -5 }}
                  onClick={() => setActiveTab(calc.id as CalculatorType)}
                  className="cursor-pointer group"
                >
                  <Card className="h-full hover:border-blue-200 hover:shadow-md transition-all">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 ${calc.color}`}>
                      <calc.icon size={28} />
                    </div>
                    <h3 className="text-xl font-bold text-slate-800 mb-2 group-hover:text-blue-600 transition-colors">{calc.name}</h3>
                    <p className="text-slate-500 text-sm mb-6">Plan your {calc.name.toLowerCase()} with UAE-specific rules and insights.</p>
                    <div className="flex items-center text-blue-600 font-bold text-sm">
                      Start Calculating <ChevronRight size={16} className="ml-1 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>

            <div className="bg-slate-900 rounded-3xl p-12 text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 p-12 opacity-10">
                <TrendingUp size={240} />
              </div>
              <div className="relative z-10 max-w-2xl">
                <h2 className="text-3xl font-bold mb-4">Are you a Financial Advisor or Bank?</h2>
                <p className="text-slate-400 text-lg mb-8">Partner with DirhamWise to receive high-quality, pre-qualified leads from UAE residents actively looking for financial products.</p>
                <div className="flex gap-4">
                  <Button variant="primary" size="lg">Become a Partner</Button>
                  <Button variant="outline" size="lg" className="text-white border-slate-700 hover:bg-slate-800">Learn More</Button>
                </div>
              </div>
            </div>
          </div>
        );
      case 'mortgage':
        return <MortgageCalculator />;
      case 'salary':
        return <SalaryCalculator />;
      case 'gratuity':
        return <GratuityCalculator />;
      case 'rent':
        return <RentAffordabilityCalculator />;
      case 'admin':
        return <AdminPanel />;
      case 'dashboard':
        return <UserDashboard />;
      default:
        return (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 mb-6">
              <Calculator size={40} />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">Calculator Coming Soon</h2>
            <p className="text-slate-500 max-w-md">We're currently building this UAE-specific calculator. Subscribe to get notified when it's ready!</p>
            <Button className="mt-8" onClick={() => setActiveTab('home')}>Back to Home</Button>
          </div>
        );
    }
  };

  if (isLoading) {
    return <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-400">Loading DirhamWise...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans">
      {/* Sidebar */}
      <aside 
        className={`${isSidebarOpen ? 'w-72' : 'w-20'} bg-white border-r border-slate-200 transition-all duration-300 flex flex-col fixed h-full z-50`}
      >
        <div className="p-6 flex items-center justify-between">
          {isSidebarOpen && (
            <div className="flex items-center gap-2 font-black text-2xl text-blue-600 tracking-tighter">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
                <TrendingUp size={20} />
              </div>
              DirhamWise
            </div>
          )}
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 hover:bg-slate-100 rounded-lg text-slate-400"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          <div className="py-4">
            <p className={`text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 px-2 ${!isSidebarOpen && 'hidden'}`}>Main Menu</p>
            <NavItem 
              icon={LayoutDashboard} 
              label="Home" 
              active={activeTab === 'home'} 
              onClick={() => setActiveTab('home')}
              collapsed={!isSidebarOpen}
            />
            {user && (
              <NavItem 
                icon={TrendingUp} 
                label="Dashboard" 
                active={activeTab === 'dashboard'} 
                onClick={() => setActiveTab('dashboard')}
                collapsed={!isSidebarOpen}
              />
            )}
            {user?.role === 'admin' && (
              <NavItem 
                icon={Users} 
                label="Admin Panel" 
                active={activeTab === 'admin'} 
                onClick={() => setActiveTab('admin')}
                collapsed={!isSidebarOpen}
              />
            )}
          </div>

          <div className="py-4">
            <p className={`text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 px-2 ${!isSidebarOpen && 'hidden'}`}>Calculators</p>
            {calculators.map(calc => (
              <NavItem 
                key={calc.id}
                icon={calc.icon} 
                label={calc.name} 
                active={activeTab === calc.id} 
                onClick={() => setActiveTab(calc.id as CalculatorType)}
                collapsed={!isSidebarOpen}
              />
            ))}
          </div>
        </nav>

        <div className="p-4 border-t border-slate-100">
          {user ? (
            <>
              <NavItem icon={Settings} label="Settings" collapsed={!isSidebarOpen} />
              <NavItem icon={LogOut} label="Logout" onClick={logout} collapsed={!isSidebarOpen} />
            </>
          ) : (
            <>
              <NavItem icon={LogIn} label="Log In" onClick={() => { setAuthMode('login'); setIsAuthModalOpen(true); }} collapsed={!isSidebarOpen} />
              <NavItem icon={UserPlus} label="Sign Up" onClick={() => { setAuthMode('signup'); setIsAuthModalOpen(true); }} collapsed={!isSidebarOpen} />
            </>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className={`flex-1 transition-all duration-300 ${isSidebarOpen ? 'ml-72' : 'ml-20'}`}>
        {/* Header */}
        <header className="bg-white border-b border-slate-200 h-20 flex items-center justify-between px-8 sticky top-0 z-40">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-bold text-slate-800 capitalize">
              {activeTab.replace('-', ' ')}
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <button className="p-2 text-slate-400 hover:bg-slate-50 rounded-full relative">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            {user ? (
              <div className="flex items-center gap-3">
                <div className="text-right hidden md:block">
                  <p className="text-sm font-bold text-slate-800">{user.name}</p>
                  <p className="text-xs text-slate-500">{user.email}</p>
                </div>
                <div className="h-10 w-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold">
                  {user.name?.charAt(0)}
                </div>
              </div>
            ) : (
              <Button size="sm" onClick={() => { setAuthMode('login'); setIsAuthModalOpen(true); }}>Sign In</Button>
            )}
          </div>
        </header>

        {/* Content Area */}
        <div className="p-8 max-w-7xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer Ad Placement */}
        <div className="p-8 border-t border-slate-200 bg-white mt-12">
          <div className="max-w-4xl mx-auto p-4 bg-slate-50 border border-dashed border-slate-300 rounded-xl flex items-center justify-center text-slate-400 text-sm font-medium">
            ADVERTISEMENT: Premium UAE Real Estate Opportunities
          </div>
        </div>
      </main>

      {isAuthModalOpen && (
        <AuthModal 
          onClose={() => setIsAuthModalOpen(false)} 
          initialMode={authMode} 
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

function NavItem({ icon: Icon, label, active = false, onClick, collapsed = false }: any) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all group ${
        active 
          ? 'bg-blue-600 text-white shadow-md shadow-blue-200' 
          : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
      }`}
    >
      <Icon size={20} className={active ? 'text-white' : 'group-hover:text-blue-600'} />
      {!collapsed && <span className="font-medium">{label}</span>}
    </button>
  );
}
