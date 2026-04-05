import React, { useState, useEffect } from 'react';
import { Card, Input, Button } from '../components/UI';
import { calculateMortgage } from '../services/calculatorLogic';
import { LeadForm } from '../components/LeadForm';
import { Home, Percent, Wallet, Info, TrendingUp, Save, Check } from 'lucide-react';
import { useAuth, handleFirestoreError, OperationType } from '../context/AuthContext';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export const MortgageCalculator: React.FC = () => {
  const { user } = useAuth();
  const [propertyValue, setPropertyValue] = useState(2000000);
  const [downPayment, setDownPayment] = useState(400000);
  const [rate, setRate] = useState(4.5);
  const [years, setYears] = useState(25);
  const [results, setResults] = useState<any>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    const res = calculateMortgage(propertyValue, downPayment, rate, years);
    setResults(res);
    setIsSaved(false);
  }, [propertyValue, downPayment, rate, years]);

  const saveToFirestore = async () => {
    if (!user || !results) return;
    setIsSaving(true);
    try {
      const path = 'calculations';
      await addDoc(collection(db, path), {
        userId: user.id,
        type: 'mortgage',
        inputs: { propertyValue, downPayment, rate, years },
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
          <Card title="Mortgage Details" icon={Home}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input 
                label="Property Value (AED)" 
                type="number" 
                value={propertyValue} 
                onChange={(e) => setPropertyValue(Number(e.target.value))}
                prefix="AED"
              />
              <Input 
                label="Down Payment (AED)" 
                type="number" 
                value={downPayment} 
                onChange={(e) => setDownPayment(Number(e.target.value))}
                prefix="AED"
                error={downPayment < propertyValue * 0.2 ? "Min 20% down payment required for expats" : ""}
              />
              <Input 
                label="Interest Rate (%)" 
                type="number" 
                step="0.1"
                value={rate} 
                onChange={(e) => setRate(Number(e.target.value))}
                prefix="%"
              />
              <Input 
                label="Loan Term (Years)" 
                type="number" 
                value={years} 
                onChange={(e) => setYears(Number(e.target.value))}
                prefix="Yrs"
              />
            </div>
            
            <div className="mt-8 p-4 bg-blue-50 rounded-xl flex gap-3 items-start">
              <Info className="text-blue-600 shrink-0" size={20} />
              <div className="text-sm text-blue-800">
                <p className="font-semibold mb-1">UAE Mortgage Rules:</p>
                <ul className="list-disc list-inside space-y-1 opacity-80">
                  <li>Expats: 80% LTV for first home &lt; 5M AED</li>
                  <li>Locals: 85% LTV for first home &lt; 5M AED</li>
                  <li>Max term: 25 years</li>
                </ul>
              </div>
            </div>
          </Card>

          {results && (
            <Card title="Payment Breakdown" icon={Percent}>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-4 bg-slate-50 rounded-xl">
                  <p className="text-sm text-slate-500 mb-1">Monthly Payment</p>
                  <p className="text-2xl font-bold text-blue-600">AED {results.monthlyPayment.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl">
                  <p className="text-sm text-slate-500 mb-1">Total Interest</p>
                  <p className="text-2xl font-bold text-slate-800">AED {results.totalInterest.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl">
                  <p className="text-sm text-slate-500 mb-1">Loan-to-Value (LTV)</p>
                  <p className="text-2xl font-bold text-slate-800">{results.ltv.toFixed(1)}%</p>
                </div>
              </div>
              
              <div className="mt-8 flex justify-between items-end">
                <div className="flex-1">
                  <h4 className="font-semibold text-slate-800 mb-4">Insights</h4>
                  <div className="space-y-3">
                    {results.ltv > 80 && (
                      <div className="p-3 bg-amber-50 border border-amber-100 rounded-lg text-sm text-amber-800">
                        Your LTV is above 80%. Most UAE banks require at least 20% down payment for expats.
                      </div>
                    )}
                    <div className="p-3 bg-green-50 border border-green-100 rounded-lg text-sm text-green-800">
                      A 0.5% decrease in interest rate could save you AED {(results.totalInterest * 0.1).toLocaleString(undefined, { maximumFractionDigits: 0 })} over the loan term.
                    </div>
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
          <Card title="Top Mortgage Offers" icon={TrendingUp}>
            <div className="space-y-4">
              {[
                { bank: "Emirates NBD", rate: "4.24%", type: "Fixed 3 Years", cta: "Apply Now" },
                { bank: "ADCB", rate: "4.35%", type: "Fixed 5 Years", cta: "Apply Now" },
                { bank: "HSBC UAE", rate: "4.15%", type: "Variable", cta: "Apply Now" },
              ].map((offer, i) => (
                <div key={i} className="p-4 border border-slate-100 rounded-xl hover:border-blue-200 transition-all group">
                  <div className="flex justify-between items-start mb-2">
                    <h5 className="font-bold text-slate-800">{offer.bank}</h5>
                    <span className="text-blue-600 font-bold">{offer.rate}</span>
                  </div>
                  <p className="text-xs text-slate-500 mb-3">{offer.type}</p>
                  <Button variant="outline" size="sm" className="w-full group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600">
                    {offer.cta}
                  </Button>
                </div>
              ))}
            </div>
          </Card>

          <div className="p-6 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl text-white shadow-lg">
            <h4 className="text-xl font-bold mb-2">Need a Pre-Approval?</h4>
            <p className="text-blue-100 text-sm mb-6">Get your mortgage pre-approval in 48 hours with our partner brokers.</p>
            <Button variant="secondary" className="w-full bg-white text-blue-600 hover:bg-blue-50">
              Talk to an Expert
            </Button>
          </div>
        </div>
      </div>

      <LeadForm 
        calculatorType="mortgage" 
        title="Get Pre-Approved for Your UAE Dream Home"
        description="Our mortgage experts compare 20+ UAE banks to find you the lowest rates and highest LTV."
        ctaText="Get Free Mortgage Quote"
      />
    </div>
  );
};
