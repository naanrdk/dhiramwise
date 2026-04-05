export interface Lead {
  id: number;
  name: string;
  email: string;
  phone: string;
  salaryRange: string;
  intent: string;
  calculatorType: string;
  createdAt: string;
  score: number;
}

export interface CalculatorResult {
  title: string;
  value: string;
  description?: string;
  breakdown?: { label: string; value: string }[];
  insights?: string[];
}

export type CalculatorType = 
  | 'salary' 
  | 'gratuity' 
  | 'mortgage' 
  | 'rent' 
  | 'car-loan' 
  | 'credit-card' 
  | 'savings';
