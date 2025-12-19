export enum Stage {
  Screening = 'Screening',
  L1 = 'L1 Round',
  L2 = 'L2 Round',
  HR = 'HR Round',
  Offer = 'Offer',
  Onboarded = 'Onboarded',
  Rejected = 'Rejected'
}

export enum Priority {
  P1 = 'P1', // High
  P2 = 'P2', // Medium
  P3 = 'P3'  // Low
}

export interface Candidate {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  skillset: string[];
  experience: string;
  location: string;
  stage: Stage;
  priority: Priority;
  vendor?: string;
  hiringManager?: string;
  resumeUrl?: string; // Mock URL
  appliedDate: string;
  notes?: string;
}

export interface InterviewSlot {
  id: string;
  date: string;
  timeStart: string;
  timeEnd: string;
  interviewer: string;
  isAvailable: boolean;
}

export interface KpiStat {
  label: string;
  value: string | number;
  trend?: string;
  trendUp?: boolean;
  iconName: string;
}