import React, { useState, useEffect } from 'react';
import { Card, Input, Button } from '../components/UI';
import { calculateSalary } from '../services/calculatorLogic';
import { LeadForm } from '../components/LeadForm';
import { Wallet, PieChart, Info, TrendingUp, Save, Check } from 'lucide-react';
import { useAuth, handleFirestoreError, OperationType } from '../context/AuthContext';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export const SalaryCalculator: React.FC = () => {
  const { user } = useAuth();
  const [basic, setBasic] = useState(15000);
  const [housing, setHousing] = useState(5000);
  const [transport, setTransport] = useState(2000);
  const [other, setOther] = useState(0);
  const [results, setResults] = useState<any>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    const res = calculateSalary(basic, housing, transport, other);
    setResults(res);
    setIsSaved(false);
  }, [basic, housing, transport, other]);

  const saveToFirestore = async () => {
    if (!user || !results) return;
    setIsSaving(true);
    try {
      const path = 'calculations';
      await addDoc(collection(db, path), {
        userId: user.id,
        type: 'salary',
        inputs: { basic, housing, transport, other },
        results,
        createdAt: serverTimestamp()
      });
      setIsSaved(true);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'calculations');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card title="Salary Breakdown" icon={Wallet}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input 
                label="Basic Salary (AED)" 
                type="number" 
                value={basic} 
                onChange={(e) => setBasic(Number(e.target.value))}
                prefix="AED"
              />
              <Input 
                label="Housing Allowance (AED)" 
                type="number" 
                value={housing} 
                onChange={(e) => setHousing(Number(e.target.value))}
                prefix="AED"
              />
              <Input 
                label="Transportation (AED)" 
                type="number" 
                value={transport} 
                onChange={(e) => setTransport(Number(e.target.value))}
                prefix="AED"
              />
              <Input 
                label="Other Allowances (AED)" 
                type="number" 
                value={other} 
                onChange={(e) => setOther(Number(e.target.value))}
                prefix="AED"
              />
            </div>
            
            <div className="mt-8 p-4 bg-blue-50 rounded-xl flex gap-3 items-start">
              <Info className="text-blue-600 shrink-0" size={20} />
              <div className="text-sm text-blue-800">
                <p className="font-semibold mb-1">UAE Salary Insights:</p>
                <ul className="list-disc list-inside space-y-1 opacity-80">
                  <li>No personal income tax in the UAE</li>
                  <li>Gratuity is calculated on Basic Salary only</li>
                  <li>Most banks require a minimum salary of AED 5,000 for credit cards</li>
                </ul>
              </div>
            </div>
          </Card>

          {results && (
            <Card title="Total Compensation" icon={PieChart}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 bg-blue-600 rounded-2xl text-white">
                  <p className="text-blue-100 mb-1">Monthly Total</p>
                  <p className="text-4xl font-bold">AED {results.total.toLocaleString()}</p>
                </div>
                <div className="p-6 bg-slate-800 rounded-2xl text-white">
                  <p className="text-slate-400 mb-1">Annual Total</p>
                  <p className="text-4xl font-bold">AED {results.annual.toLocaleString()}</p>
                </div>
              </div>
              
              <div className="mt-8 flex justify-between items-end">
                <div className="flex-1">
                  <h4 className="font-semibold text-slate-800 mb-4">Breakdown</h4>
                  <div className="space-y-3">
                    {results.breakdown.map((item: any, i: number) => (
                      <div key={i} className="flex justify-between items-center p-3 border-b border-slate-100 last:border-0">
                        <span className="text-slate-600">{item.label}</span>
                        <span className="font-bold text-slate-800">AED {item.value.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
                {user && (
                  <Button 
                    onClick={saveToFirestore} 
                    disabled={isSaving || isSaved}
                    variant={isSaved ? "outline" : "primary"}
                    className="ml-6 flex gap-2"
                  >
                    {isSaved ? <Check size={18} /> : <Save size={18} />}
                    {isSaved ? "Saved" : isSaving ? "Saving..." : "Save Calculation"}
                  </Button>
                )}
              </div>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card title="Best Bank Accounts" icon={TrendingUp}>
            <div className="space-y-4">
              {[
                { bank: "ADIB", type: "Smart Account", benefit: "No Min Balance", cta: "Open Now" },
                { bank: "Mashreq", type: "Neo Account", benefit: "AED 2,500 Cashback", cta: "Open Now" },
                { bank: "FAB", type: "Elite Account", benefit: "Airport Lounge Access", cta: "Open Now" },
              ].map((offer, i) => (
                <div key={i} className="p-4 border border-slate-100 rounded-xl hover:border-blue-200 transition-all group">
                  <div className="flex justify-between items-start mb-2">
                    <h5 className="font-bold text-slate-800">{offer.bank}</h5>
                    <span className="text-green-600 font-bold text-xs">Recommended</span>
                  </div>
                  <p className="text-xs text-slate-500 mb-1">{offer.type}</p>
                  <p className="text-xs text-blue-600 font-semibold mb-3">{offer.benefit}</p>
                  <Button variant="outline" size="sm" className="w-full group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600">
                    {offer.cta}
                  </Button>
                </div>
              ))}
            </div>
          </Card>

          <div className="p-6 bg-gradient-to-br from-green-600 to-emerald-700 rounded-2xl text-white shadow-lg">
            <h4 className="text-xl font-bold mb-2">Maximize Your Savings</h4>
            <p className="text-green-100 text-sm mb-6">Learn how to save 20% of your salary with our UAE savings guide.</p>
            <Button variant="secondary" className="w-full bg-white text-green-600 hover:bg-green-50">
              Download Guide
            </Button>
          </div>
        </div>
      </div>

      <LeadForm 
        calculatorType="salary" 
        title="Compare Best Credit Cards for Your Salary"
        description={`Based on your salary of AED ${results?.total.toLocaleString()}, you qualify for premium cards with cashback and travel benefits.`}
        ctaText="See Eligible Cards"
      />
    </div>
  );
};
