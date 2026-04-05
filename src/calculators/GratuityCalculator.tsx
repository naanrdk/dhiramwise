import React, { useState, useEffect } from 'react';
import { Card, Input, Button } from '../components/UI';
import { calculateGratuity } from '../services/calculatorLogic';
import { LeadForm } from '../components/LeadForm';
import { Briefcase, Calendar, Info, TrendingUp, Save, Check } from 'lucide-react';
import { useAuth, handleFirestoreError, OperationType } from '../context/AuthContext';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export const GratuityCalculator: React.FC = () => {
  const { user } = useAuth();
  const [basicSalary, setBasicSalary] = useState(10000);
  const [years, setYears] = useState(5);
  const [months, setMonths] = useState(0);
  const [days, setDays] = useState(0);
  const [results, setResults] = useState<number>(0);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    const res = calculateGratuity(basicSalary, years, months, days);
    setResults(res);
    setIsSaved(false);
  }, [basicSalary, years, months, days]);

  const saveToFirestore = async () => {
    if (!user || results <= 0) return;
    setIsSaving(true);
    try {
      const path = 'calculations';
      await addDoc(collection(db, path), {
        userId: user.id,
        type: 'gratuity',
        inputs: { basicSalary, years, months, days },
        results: { total: results },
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
          <Card title="Gratuity Calculation" icon={Briefcase}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input 
                label="Basic Salary (AED)" 
                type="number" 
                value={basicSalary} 
                onChange={(e) => setBasicSalary(Number(e.target.value))}
                prefix="AED"
              />
              <div className="grid grid-cols-3 gap-4">
                <Input 
                  label="Years" 
                  type="number" 
                  value={years} 
                  onChange={(e) => setYears(Number(e.target.value))}
                />
                <Input 
                  label="Months" 
                  type="number" 
                  value={months} 
                  onChange={(e) => setMonths(Number(e.target.value))}
                />
                <Input 
                  label="Days" 
                  type="number" 
                  value={days} 
                  onChange={(e) => setDays(Number(e.target.value))}
                />
              </div>
            </div>
            
            <div className="mt-8 p-4 bg-blue-50 rounded-xl flex gap-3 items-start">
              <Info className="text-blue-600 shrink-0" size={20} />
              <div className="text-sm text-blue-800">
                <p className="font-semibold mb-1">UAE Gratuity Law:</p>
                <ul className="list-disc list-inside space-y-1 opacity-80">
                  <li>21 days of basic salary for each year of service (first 5 years)</li>
                  <li>30 days of basic salary for each year of service (after 5 years)</li>
                  <li>Total gratuity cannot exceed 2 years' salary</li>
                  <li>No gratuity if service is less than 1 year</li>
                </ul>
              </div>
            </div>
          </Card>

          {results > 0 && (
            <Card title="Your Estimated Gratuity" icon={TrendingUp}>
              <div className="p-8 bg-blue-600 rounded-2xl text-white text-center">
                <p className="text-blue-100 mb-2">Estimated Gratuity Amount</p>
                <p className="text-5xl font-bold">AED {results.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
              </div>
              
              <div className="mt-8 flex justify-between items-end">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
                  <div className="p-4 border border-slate-100 rounded-xl">
                    <p className="text-sm text-slate-500 mb-1">Daily Basic Salary</p>
                    <p className="text-xl font-bold text-slate-800">AED {(basicSalary / 30).toFixed(2)}</p>
                  </div>
                  <div className="p-4 border border-slate-100 rounded-xl">
                    <p className="text-sm text-slate-500 mb-1">Total Service Period</p>
                    <p className="text-xl font-bold text-slate-800">{years}y {months}m {days}d</p>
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
          <Card title="Invest Your Gratuity" icon={TrendingUp}>
            <div className="space-y-4">
              {[
                { provider: "National Bonds", type: "Savings Bonds", return: "Up to 4% p.a.", cta: "Invest Now" },
                { provider: "Sarwa", type: "Robo-Advisor", return: "Diversified Portfolio", cta: "Start Investing" },
                { provider: "StashAway", type: "Wealth Management", return: "Risk-Managed", cta: "Learn More" },
              ].map((offer, i) => (
                <div key={i} className="p-4 border border-slate-100 rounded-xl hover:border-blue-200 transition-all group">
                  <div className="flex justify-between items-start mb-2">
                    <h5 className="font-bold text-slate-800">{offer.provider}</h5>
                    <span className="text-blue-600 font-bold text-xs">Popular</span>
                  </div>
                  <p className="text-xs text-slate-500 mb-1">{offer.type}</p>
                  <p className="text-xs text-green-600 font-semibold mb-3">{offer.return}</p>
                  <Button variant="outline" size="sm" className="w-full group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600">
                    {offer.cta}
                  </Button>
                </div>
              ))}
            </div>
          </Card>

          <div className="p-6 bg-gradient-to-br from-indigo-600 to-purple-700 rounded-2xl text-white shadow-lg">
            <h4 className="text-xl font-bold mb-2">Plan Your Retirement</h4>
            <p className="text-indigo-100 text-sm mb-6">Your gratuity is just the start. Build a sustainable retirement plan in the UAE.</p>
            <Button variant="secondary" className="w-full bg-white text-indigo-600 hover:bg-indigo-50">
              Retirement Planner
            </Button>
          </div>
        </div>
      </div>

      <LeadForm 
        calculatorType="gratuity" 
        title="Protect Your Financial Future"
        description="Leaving your job? Talk to a financial advisor about how to reinvest your gratuity for long-term growth."
        ctaText="Get Free Investment Plan"
      />
    </div>
  );
};
