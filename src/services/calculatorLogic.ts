/**
 * UAE Personal Finance Calculation Logic
 * All formulas are based on UAE Labour Law and common banking practices.
 */

/**
 * 1. Salary Calculator
 * UAE has no personal income tax.
 * Often split into Basic Salary, Housing Allowance, and Transportation/Other.
 */
export const calculateSalary = (basic: number, housing: number, transport: number, other: number = 0) => {
  const total = basic + housing + transport + other;
  return {
    total,
    monthly: total,
    annual: total * 12,
    breakdown: [
      { label: "Basic Salary", value: basic },
      { label: "Housing Allowance", value: housing },
      { label: "Transportation", value: transport },
      { label: "Other Allowances", value: other },
    ]
  };
};

/**
 * 2. End of Service Gratuity (UAE Labour Law)
 * - Less than 1 year: No gratuity
 * - 1 to 5 years: 21 days of basic salary per year
 * - More than 5 years: 30 days of basic salary per year for each year after 5
 * Note: Total gratuity cannot exceed 2 years' salary.
 */
export const calculateGratuity = (basicSalary: number, years: number, months: number = 0, days: number = 0) => {
  const totalYears = years + (months / 12) + (days / 365);
  
  if (totalYears < 1) return 0;

  let gratuity = 0;
  const dailyBasic = basicSalary / 30;

  if (totalYears <= 5) {
    gratuity = dailyBasic * 21 * totalYears;
  } else {
    // First 5 years
    gratuity = dailyBasic * 21 * 5;
    // Years after 5
    gratuity += dailyBasic * 30 * (totalYears - 5);
  }

  // Cap at 2 years of total salary (using basic for simplicity here, though law says 'remuneration')
  const cap = basicSalary * 24;
  return Math.min(gratuity, cap);
};

/**
 * 3. Mortgage Calculator
 * UAE LTV Rules:
 * - Expats: 80% for first home < 5M AED, 60% for second home.
 * - Locals: 85% for first home < 5M AED.
 */
export const calculateMortgage = (propertyValue: number, downPayment: number, rate: number, years: number) => {
  const loanAmount = propertyValue - downPayment;
  const monthlyRate = rate / 100 / 12;
  const numberOfPayments = years * 12;

  const monthlyPayment = (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments)) / 
                         (Math.pow(1 + monthlyRate, numberOfPayments) - 1);

  const totalPayment = monthlyPayment * numberOfPayments;
  const totalInterest = totalPayment - loanAmount;

  return {
    monthlyPayment,
    totalPayment,
    totalInterest,
    loanAmount,
    ltv: (loanAmount / propertyValue) * 100
  };
};

/**
 * 4. Rent Affordability
 * Rule of thumb: Rent should not exceed 30% of gross income.
 */
export const calculateRentAffordability = (monthlyIncome: number) => {
  const recommended = monthlyIncome * 0.3;
  const max = monthlyIncome * 0.4;
  return { recommended, max };
};

/**
 * 5. Car Loan (Flat vs Reducing)
 * UAE banks often quote flat rates.
 * Reducing rate is roughly 1.8x the flat rate.
 */
export const calculateCarLoan = (loanAmount: number, rate: number, years: number, type: 'flat' | 'reducing') => {
  if (type === 'flat') {
    const totalInterest = loanAmount * (rate / 100) * years;
    const totalPayment = loanAmount + totalInterest;
    const monthlyPayment = totalPayment / (years * 12);
    return { monthlyPayment, totalPayment, totalInterest };
  } else {
    const monthlyRate = rate / 100 / 12;
    const numberOfPayments = years * 12;
    const monthlyPayment = (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments)) / 
                           (Math.pow(1 + monthlyRate, numberOfPayments) - 1);
    const totalPayment = monthlyPayment * numberOfPayments;
    const totalInterest = totalPayment - loanAmount;
    return { monthlyPayment, totalPayment, totalInterest };
  }
};
