export interface SymptomAnalysisResponse {
  symptom_summary: string;
  possible_conditions: {
    name: string;
    probability: string;
    reason: string;
  }[];
  recommended_specialist: string;
  urgency_level: 'Low' | 'Medium' | 'High' | 'Emergency';
  home_care_advice: string[];
  doctor_search_filters: {
    specialization: string;
    max_distance_km: string;
    price_range: string;
    availability: string;
  };
  safety_note: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  analysis?: SymptomAnalysisResponse;
  timestamp: number;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  fee: number;
  rating: number;
  availability: string[];
  image?: string;
  address?: string;
}

export interface Appointment {
  id: string;
  userId: string;
  doctorId: string;
  doctorName: string;
  date: string;
  time: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  fee: number;
  commission: number;
  paymentStatus: 'unpaid' | 'paid';
  timestamp: number;
}

export interface CartItem {
  id: string;
  doctorId: string;
  doctorName: string;
  specialty: string;
  fee: number;
  date: string;
  time: string;
}
