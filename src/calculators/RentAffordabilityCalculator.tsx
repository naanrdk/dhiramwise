import React, { useState, useEffect } from 'react';
import { Card, Input, Button } from '../components/UI';
import { calculateRentAffordability } from '../services/calculatorLogic';
import { LeadForm } from '../components/LeadForm';
import { Home, Wallet, Info, TrendingUp, MapPin, Save, Check } from 'lucide-react';
import { useAuth, handleFirestoreError, OperationType } from '../context/AuthContext';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export const RentAffordabilityCalculator: React.FC = () => {
  const { user } = useAuth();
  const [monthlyIncome, setMonthlyIncome] = useState(20000);
  const [results, setResults] = useState<any>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    const res = calculateRentAffordability(monthlyIncome);
    setResults(res);
    setIsSaved(false);
  }, [monthlyIncome]);

  const saveToFirestore = async () => {
    if (!user || !results) return;
    setIsSaving(true);
    try {
      const path = 'calculations';
      await addDoc(collection(db, path), {
        userId: user.id,
        type: 'rent',
        inputs: { monthlyIncome },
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
          <Card title="Income Details" icon={Wallet}>
            <div className="max-w-md">
              <Input 
                label="Total Monthly Household Income (AED)" 
                type="number" 
                value={monthlyIncome} 
                onChange={(e) => setMonthlyIncome(Number(e.target.value))}
                prefix="AED"
              />
            </div>
            
            <div className="mt-8 p-4 bg-blue-50 rounded-xl flex gap-3 items-start">
              <Info className="text-blue-600 shrink-0" size={20} />
              <div className="text-sm text-blue-800">
                <p className="font-semibold mb-1">UAE Renting Tips:</p>
                <ul className="list-disc list-inside space-y-1 opacity-80">
                  <li>Rent is typically paid in 1, 2, 4, or 6 checks</li>
                  <li>Security deposit is usually 5% (unfurnished) or 10% (furnished)</li>
                  <li>Agency commission is typically 5% of annual rent</li>
                  <li>Ejari registration fee is approx. AED 220</li>
                </ul>
              </div>
            </div>
          </Card>

          {results && (
            <Card title="Affordability Analysis" icon={Home}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 bg-green-50 border border-green-100 rounded-2xl">
                  <p className="text-green-700 text-sm font-bold uppercase tracking-wider mb-2">Recommended Annual Rent</p>
                  <p className="text-3xl font-bold text-green-800">AED {(results.recommended * 12).toLocaleString()}</p>
                  <p className="text-sm text-green-600 mt-2">AED {results.recommended.toLocaleString()} / month</p>
                </div>
                <div className="p-6 bg-amber-50 border border-amber-100 rounded-2xl">
                  <p className="text-amber-700 text-sm font-bold uppercase tracking-wider mb-2">Maximum Annual Rent</p>
                  <p className="text-3xl font-bold text-amber-800">AED {(results.max * 12).toLocaleString()}</p>
                  <p className="text-sm text-amber-600 mt-2">AED {results.max.toLocaleString()} / month</p>
                </div>
              </div>
              
              <div className="mt-8 flex justify-between items-end">
                <div className="flex-1">
                  <h4 className="font-semibold text-slate-800 mb-4">What can you afford?</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[
                      { area: "JVC / Al Furjan", type: "1-2 Bedroom", price: "AED 60k - 85k" },
                      { area: "Dubai Marina", type: "Studio / 1 Bed", price: "AED 80k - 110k" },
                      { area: "Downtown Dubai", type: "Studio", price: "AED 90k - 120k" },
                    ].map((item, i) => (
                      <div key={i} className="p-4 border border-slate-100 rounded-xl">
                        <div className="flex items-center gap-2 text-blue-600 mb-2">
                          <MapPin size={14} />
                          <span className="text-xs font-bold uppercase">{item.area}</span>
                        </div>
                        <p className="font-bold text-slate-800">{item.type}</p>
                        <p className="text-sm text-slate-500">{item.price}</p>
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
          <Card title="Top Rental Portals" icon={TrendingUp}>
            <div className="space-y-4">
              {[
                { name: "Property Finder", desc: "Largest selection of verified listings", cta: "Search Now" },
                { name: "Bayut", desc: "Detailed area guides and floor plans", cta: "Search Now" },
                { name: "Dubizzle", desc: "Direct from landlord options", cta: "Search Now" },
              ].map((portal, i) => (
                <div key={i} className="p-4 border border-slate-100 rounded-xl hover:border-blue-200 transition-all group">
                  <h5 className="font-bold text-slate-800 mb-1">{portal.name}</h5>
                  <p className="text-xs text-slate-500 mb-3">{portal.desc}</p>
                  <Button variant="outline" size="sm" className="w-full group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600">
                    {portal.cta}
                  </Button>
                </div>
              ))}
            </div>
          </Card>

          <div className="p-6 bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl text-white shadow-lg">
            <h4 className="text-xl font-bold mb-2">Move-in Loans</h4>
            <p className="text-amber-100 text-sm mb-6">Pay your annual rent in monthly installments with our partner financing options.</p>
            <Button variant="secondary" className="w-full bg-white text-amber-600 hover:bg-amber-50">
              Check Eligibility
            </Button>
          </div>
        </div>
      </div>

      <LeadForm 
        calculatorType="rent" 
        title="Find Your Perfect UAE Home"
        description="Our relocation experts help you find the best areas based on your budget and lifestyle."
        ctaText="Get Free Area Guide"
      />
    </div>
  );
};
