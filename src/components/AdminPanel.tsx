import React, { useState, useEffect } from 'react';
import { Card, Button } from './UI';
import { Lead } from '../types';
import { 
  Users, 
  Download, 
  Filter, 
  Search, 
  Mail, 
  Phone, 
  Calendar, 
  TrendingUp, 
  Star, 
  DollarSign 
} from 'lucide-react';
import { db } from '../firebase';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { useAuth, handleFirestoreError, OperationType } from '../context/AuthContext';

export const AdminPanel: React.FC = () => {
  const { user } = useAuth();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user || user.role !== 'admin') return;

    const path = 'leads';
    const q = query(collection(db, path), orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setLeads(snapshot.docs.map(doc => ({ 
        id: doc.id, 
        ...doc.data() 
      } as any)));
      setIsLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const exportLeads = () => {
    const csv = [
      ['ID', 'Name', 'Email', 'Phone', 'Salary Range', 'Intent', 'Calculator', 'Score', 'Date'],
      ...leads.map(l => [
        l.id, 
        l.name, 
        l.email, 
        l.phone, 
        l.salaryRange, 
        l.intent, 
        l.calculatorType, 
        l.score, 
        (l.createdAt as any)?.toDate?.()?.toLocaleDateString() || l.createdAt
      ])
    ].map(e => e.join(",")).join("\n");

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('hidden', '');
    a.setAttribute('href', url);
    a.setAttribute('download', 'leads.csv');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  if (user?.role !== 'admin') {
    return (
      <div className="py-24 text-center">
        <h2 className="text-2xl font-bold text-slate-800">Access Denied</h2>
        <p className="text-slate-500">You do not have permission to view this page.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Lead Management</h2>
          <p className="text-slate-500">View and manage captured leads from all calculators.</p>
        </div>
        <Button onClick={exportLeads} variant="outline" className="flex gap-2">
          <Download size={18} />
          Export CSV
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4 flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl"><Users size={24} /></div>
          <div>
            <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">Total Leads</p>
            <p className="text-2xl font-bold text-slate-800">{leads.length}</p>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-4">
          <div className="p-3 bg-green-50 text-green-600 rounded-xl"><TrendingUp size={24} /></div>
          <div>
            <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">Conversion Rate</p>
            <p className="text-2xl font-bold text-slate-800">4.2%</p>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl"><Star size={24} /></div>
          <div>
            <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">High Quality</p>
            <p className="text-2xl font-bold text-slate-800">{leads.filter(l => (l.score || 0) > 70).length}</p>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-4">
          <div className="p-3 bg-purple-50 text-purple-600 rounded-xl"><DollarSign size={24} /></div>
          <div>
            <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">Est. Revenue</p>
            <p className="text-2xl font-bold text-slate-800">AED 12.4k</p>
          </div>
        </Card>
      </div>

      <Card className="overflow-hidden p-0">
        <div className="p-4 border-b border-slate-100 flex gap-4 items-center bg-slate-50/50">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500/20"
              placeholder="Search leads..."
            />
          </div>
          <Button variant="outline" size="sm"><Filter size={16} className="mr-2" /> Filter</Button>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs uppercase font-bold tracking-wider">
                <th className="px-6 py-4">Lead Info</th>
                <th className="px-6 py-4">Calculator</th>
                <th className="px-6 py-4">Financial Intent</th>
                <th className="px-6 py-4">Score</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr><td colSpan={6} className="px-6 py-12 text-center text-slate-400">Loading leads...</td></tr>
              ) : leads.length === 0 ? (
                <tr><td colSpan={6} className="px-6 py-12 text-center text-slate-400">No leads captured yet.</td></tr>
              ) : (
                leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-800">{lead.name}</div>
                      <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                        <span className="flex items-center gap-1"><Mail size={12} /> {lead.email}</span>
                        <span className="flex items-center gap-1"><Phone size={12} /> {lead.phone}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 bg-blue-50 text-blue-600 text-xs font-bold rounded-md uppercase">
                        {lead.calculatorType}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      <div className="font-medium">{lead.intent}</div>
                      <div className="text-xs text-slate-400">Salary: {lead.salaryRange}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className={`w-12 h-12 rounded-full border-4 flex items-center justify-center font-bold text-sm ${
                        (lead.score || 0) > 70 ? 'border-green-500 text-green-600' : 
                        (lead.score || 0) > 40 ? 'border-amber-500 text-amber-600' : 'border-red-500 text-red-600'
                      }`}>
                        {lead.score || 0}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500">
                      <div className="flex items-center gap-1">
                        <Calendar size={14} /> 
                        {(lead.createdAt as any)?.toDate?.()?.toLocaleDateString() || 'N/A'}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Button variant="ghost" size="sm">View</Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
