import React, { useState, useEffect } from 'react';
import { Card, Button } from './UI';
import { useAuth, handleFirestoreError, OperationType } from '../context/AuthContext';
import { 
  History, 
  TrendingUp, 
  ShieldCheck, 
  ChevronRight, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  AlertCircle 
} from 'lucide-react';
import { db } from '../firebase';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';

export const UserDashboard: React.FC = () => {
  const { user } = useAuth();
  const [calculations, setCalculations] = useState<any[]>([]);
  const [leads, setLeads] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const calcsPath = 'calculations';
    const calcsQuery = query(
      collection(db, calcsPath),
      where('userId', '==', user.id),
      orderBy('createdAt', 'desc')
    );

    const unsubscribeCalcs = onSnapshot(calcsQuery, (snapshot) => {
      setCalculations(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setIsLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, calcsPath);
      setIsLoading(false);
    });

    const leadsPath = 'leads';
    const leadsQuery = query(
      collection(db, leadsPath),
      where('userId', '==', user.id),
      orderBy('createdAt', 'desc')
    );

    const unsubscribeLeads = onSnapshot(leadsQuery, (snapshot) => {
      setLeads(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, leadsPath);
    });

    return () => {
      unsubscribeCalcs();
      unsubscribeLeads();
    };
  }, [user]);

  if (isLoading) {
    return <div className="flex items-center justify-center py-24 text-slate-400">Loading dashboard...</div>;
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Welcome back, {user?.name}!</h2>
          <p className="text-slate-500">Track your financial journey and manage your applications.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="sm">Download Report</Button>
          <Button variant="primary" size="sm">New Calculation</Button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 bg-blue-600 text-white border-none shadow-lg shadow-blue-200">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-white/20 rounded-lg"><TrendingUp size={20} /></div>
            <span className="text-xs font-bold bg-white/20 px-2 py-1 rounded uppercase tracking-wider">Financial Health</span>
          </div>
          <p className="text-blue-100 text-sm mb-1">Estimated Savings Potential</p>
          <p className="text-3xl font-bold">AED 12,450 <span className="text-sm font-normal opacity-80">/ mo</span></p>
          <div className="mt-6 flex items-center gap-2 text-xs text-blue-100">
            <ShieldCheck size={14} />
            <span>Based on your latest salary calculation</span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-slate-100 text-slate-600 rounded-lg"><History size={20} /></div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Activity</span>
          </div>
          <p className="text-slate-500 text-sm mb-1">Saved Calculations</p>
          <p className="text-3xl font-bold text-slate-800">{calculations.length}</p>
          <div className="mt-6 flex items-center gap-2 text-xs text-slate-400">
            <Calendar size={14} />
            <span>Last activity: Today</span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-slate-100 text-slate-600 rounded-lg"><CheckCircle2 size={20} /></div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Applications</span>
          </div>
          <p className="text-slate-500 text-sm mb-1">Active Leads</p>
          <p className="text-3xl font-bold text-slate-800">{leads.filter(l => l.status !== 'closed').length}</p>
          <div className="mt-6 flex items-center gap-2 text-xs text-slate-400">
            <Clock size={14} />
            <span>{leads.filter(l => l.status === 'new').length} pending review</span>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card title="Recent Calculations" icon={History} className="p-0 overflow-hidden">
          <div className="divide-y divide-slate-100">
            {calculations.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-sm">No saved calculations yet.</div>
            ) : (
              calculations.slice(0, 5).map((calc, i) => (
                <div key={i} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors group cursor-pointer">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-slate-100 text-slate-600 rounded-xl flex items-center justify-center font-bold text-xs uppercase">
                      {calc.type.charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold text-slate-800 capitalize">{calc.type.replace('-', ' ')}</p>
                      <p className="text-xs text-slate-500">{calc.createdAt?.toDate().toLocaleDateString()}</p>
                    </div>
                  </div>
                  <ChevronRight size={18} className="text-slate-300 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
                </div>
              ))
            )}
          </div>
          {calculations.length > 5 && (
            <div className="p-4 bg-slate-50 text-center">
              <button className="text-sm font-bold text-blue-600 hover:underline">View All Calculations</button>
            </div>
          )}
        </Card>

        <Card title="Application Status" icon={CheckCircle2} className="p-0 overflow-hidden">
          <div className="divide-y divide-slate-100">
            {leads.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-sm">No active applications.</div>
            ) : (
              leads.slice(0, 5).map((lead, i) => (
                <div key={i} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors group">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      lead.status === 'new' ? 'text-amber-500 bg-amber-50' : 'text-green-500 bg-green-50'
                    }`}>
                      {lead.status === 'new' ? <Clock size={20} /> : <CheckCircle2 size={20} />}
                    </div>
                    <div>
                      <p className="font-bold text-slate-800 capitalize">{lead.calculatorType.replace('-', ' ')}</p>
                      <p className="text-xs text-slate-500">{lead.createdAt?.toDate().toLocaleDateString()}</p>
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-wider ${
                    lead.status === 'new' ? 'text-amber-500 bg-amber-50' : 'text-green-500 bg-green-50'
                  }`}>
                    {lead.status}
                  </span>
                </div>
              ))
            )}
          </div>
          <div className="p-6 bg-slate-50">
            <div className="flex gap-3 items-start p-4 bg-white rounded-xl border border-slate-200">
              <AlertCircle className="text-blue-600 shrink-0" size={20} />
              <div className="text-sm">
                <p className="font-bold text-slate-800 mb-1">Action Required</p>
                <p className="text-slate-500 mb-3">Please upload your latest salary certificate to proceed with your mortgage application.</p>
                <Button variant="outline" size="sm">Upload Document</Button>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
