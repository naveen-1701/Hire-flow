// API Service Layer for Azure Functions Backend
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

// Generic fetch wrapper with error handling
async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const defaultHeaders: HeadersInit = {
    'Content-Type': 'application/json',
  };

  const response = await fetch(url, {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'An error occurred' }));
    throw new Error(error.message || `HTTP error! status: ${response.status}`);
  }

  return response.json();
}

// ============================================
// CANDIDATE APIs
// ============================================
import { Candidate, Stage, Priority } from '../types';

export const candidateApi = {
  // Get all candidates
  getAll: async (): Promise<Candidate[]> => {
    return fetchApi<Candidate[]>('/candidates');
  },

  // Get candidate by ID
  getById: async (id: string): Promise<Candidate> => {
    return fetchApi<Candidate>(`/candidates/${id}`);
  },

  // Create new candidate
  create: async (candidate: Omit<Candidate, 'id'>): Promise<Candidate> => {
    return fetchApi<Candidate>('/candidates', {
      method: 'POST',
      body: JSON.stringify(candidate),
    });
  },

  // Update candidate
  update: async (id: string, candidate: Partial<Candidate>): Promise<Candidate> => {
    return fetchApi<Candidate>(`/candidates/${id}`, {
      method: 'PUT',
      body: JSON.stringify(candidate),
    });
  },

  // Delete candidate
  delete: async (id: string): Promise<void> => {
    return fetchApi<void>(`/candidates/${id}`, {
      method: 'DELETE',
    });
  },

  // Update candidate stage
  updateStage: async (id: string, stage: Stage, rejectionRound?: string): Promise<Candidate> => {
    return fetchApi<Candidate>(`/candidates/${id}/stage`, {
      method: 'PATCH',
      body: JSON.stringify({ stage, rejectionRound }),
    });
  },

  // Bulk import candidates
  bulkImport: async (candidates: Omit<Candidate, 'id'>[]): Promise<Candidate[]> => {
    return fetchApi<Candidate[]>('/candidates/bulk', {
      method: 'POST',
      body: JSON.stringify(candidates),
    });
  },

  // Get candidates by stage
  getByStage: async (stage: Stage): Promise<Candidate[]> => {
    return fetchApi<Candidate[]>(`/candidates?stage=${encodeURIComponent(stage)}`);
  },

  // Get archived candidates
  getArchived: async (): Promise<Candidate[]> => {
    return fetchApi<Candidate[]>('/candidates/archived');
  },

  // Restore archived candidate
  restore: async (id: string): Promise<Candidate> => {
    return fetchApi<Candidate>(`/candidates/${id}/restore`, {
      method: 'POST',
    });
  },
};

// ============================================
// INTERVIEW APIs
// ============================================
import { Interview, InterviewSlot, ScreeningType } from '../types';

export const interviewApi = {
  // Get all interviews
  getAll: async (): Promise<Interview[]> => {
    return fetchApi<Interview[]>('/interviews');
  },

  // Get interview by ID
  getById: async (id: string): Promise<Interview> => {
    return fetchApi<Interview>(`/interviews/${id}`);
  },

  // Schedule new interview
  schedule: async (interview: Omit<Interview, 'id' | 'meetingLink'>): Promise<Interview> => {
    return fetchApi<Interview>('/interviews', {
      method: 'POST',
      body: JSON.stringify(interview),
    });
  },

  // Update interview
  update: async (id: string, interview: Partial<Interview>): Promise<Interview> => {
    return fetchApi<Interview>(`/interviews/${id}`, {
      method: 'PUT',
      body: JSON.stringify(interview),
    });
  },

  // Cancel interview
  cancel: async (id: string): Promise<Interview> => {
    return fetchApi<Interview>(`/interviews/${id}/cancel`, {
      method: 'POST',
    });
  },

  // Complete interview
  complete: async (id: string, feedback?: string): Promise<Interview> => {
    return fetchApi<Interview>(`/interviews/${id}/complete`, {
      method: 'POST',
      body: JSON.stringify({ feedback }),
    });
  },

  // Get interviews by candidate
  getByCandidateId: async (candidateId: string): Promise<Interview[]> => {
    return fetchApi<Interview[]>(`/interviews?candidateId=${encodeURIComponent(candidateId)}`);
  },

  // Get today's interviews
  getToday: async (): Promise<Interview[]> => {
    return fetchApi<Interview[]>('/interviews/today');
  },

  // Send reminder
  sendReminder: async (id: string, type: 'candidate' | 'panelist'): Promise<void> => {
    return fetchApi<void>(`/interviews/${id}/remind`, {
      method: 'POST',
      body: JSON.stringify({ type }),
    });
  },
};

// ============================================
// INTERVIEW SLOTS APIs
// ============================================
export const slotsApi = {
  // Get all available slots
  getAll: async (): Promise<InterviewSlot[]> => {
    return fetchApi<InterviewSlot[]>('/slots');
  },

  // Get available slots by type and skillset
  getAvailable: async (roundType: ScreeningType, skillset?: string): Promise<InterviewSlot[]> => {
    let url = `/slots/available?type=${encodeURIComponent(roundType)}`;
    if (skillset) {
      url += `&skillset=${encodeURIComponent(skillset)}`;
    }
    return fetchApi<InterviewSlot[]>(url);
  },

  // Create new slot
  create: async (slot: Omit<InterviewSlot, 'id'>): Promise<InterviewSlot> => {
    return fetchApi<InterviewSlot>('/slots', {
      method: 'POST',
      body: JSON.stringify(slot),
    });
  },

  // Update slot
  update: async (id: string, slot: Partial<InterviewSlot>): Promise<InterviewSlot> => {
    return fetchApi<InterviewSlot>(`/slots/${id}`, {
      method: 'PUT',
      body: JSON.stringify(slot),
    });
  },

  // Delete slot
  delete: async (id: string): Promise<void> => {
    return fetchApi<void>(`/slots/${id}`, {
      method: 'DELETE',
    });
  },

  // Book a slot
  book: async (id: string): Promise<InterviewSlot> => {
    return fetchApi<InterviewSlot>(`/slots/${id}/book`, {
      method: 'POST',
    });
  },

  // Get slots by interviewer
  getByInterviewer: async (interviewerName: string): Promise<InterviewSlot[]> => {
    return fetchApi<InterviewSlot[]>(`/slots?interviewer=${encodeURIComponent(interviewerName)}`);
  },
};

// ============================================
// PANELIST APIs
// ============================================
import { Panelist, Skillset } from '../types';

export const panelistApi = {
  // Get all panelists
  getAll: async (): Promise<Panelist[]> => {
    return fetchApi<Panelist[]>('/panelists');
  },

  // Get panelist by ID
  getById: async (id: string): Promise<Panelist> => {
    return fetchApi<Panelist>(`/panelists/${id}`);
  },

  // Create new panelist
  create: async (panelist: Omit<Panelist, 'id'>): Promise<Panelist> => {
    return fetchApi<Panelist>('/panelists', {
      method: 'POST',
      body: JSON.stringify(panelist),
    });
  },

  // Update panelist
  update: async (id: string, panelist: Partial<Panelist>): Promise<Panelist> => {
    return fetchApi<Panelist>(`/panelists/${id}`, {
      method: 'PUT',
      body: JSON.stringify(panelist),
    });
  },

  // Delete panelist
  delete: async (id: string): Promise<void> => {
    return fetchApi<void>(`/panelists/${id}`, {
      method: 'DELETE',
    });
  },

  // Get panelists by skillset
  getBySkillset: async (skillset: Skillset): Promise<Panelist[]> => {
    return fetchApi<Panelist[]>(`/panelists?skillset=${encodeURIComponent(skillset)}`);
  },

  // Send availability reminder
  sendReminder: async (id: string): Promise<void> => {
    return fetchApi<void>(`/panelists/${id}/remind`, {
      method: 'POST',
    });
  },

  // Broadcast reminders to all
  broadcastReminders: async (): Promise<void> => {
    return fetchApi<void>('/panelists/broadcast-reminders', {
      method: 'POST',
    });
  },
};

// ============================================
// ANALYTICS APIs
// ============================================
export interface DashboardStats {
  activePipeline: number;
  evaluationsToday: number;
  offersPending: number;
  successfulHires: number;
}

export interface PipelineData {
  name: string;
  value: number;
}

export interface VelocityData {
  name: string;
  processed: number;
  hired: number;
}

export interface SourceData {
  name: string;
  value: number;
}

export interface AnalyticsOverview {
  pipelineLoad: number;
  cyclesCleared: number;
  velocityIndex: number;
  hireEfficiency: number;
}

export const analyticsApi = {
  // Get dashboard statistics
  getDashboardStats: async (): Promise<DashboardStats> => {
    return fetchApi<DashboardStats>('/analytics/dashboard');
  },

  // Get pipeline data
  getPipelineData: async (): Promise<PipelineData[]> => {
    return fetchApi<PipelineData[]>('/analytics/pipeline');
  },

  // Get velocity data
  getVelocityData: async (period: 'week' | 'month' = 'week'): Promise<VelocityData[]> => {
    return fetchApi<VelocityData[]>(`/analytics/velocity?period=${period}`);
  },

  // Get sourcing data
  getSourceData: async (): Promise<SourceData[]> => {
    return fetchApi<SourceData[]>('/analytics/sources');
  },

  // Get overview metrics
  getOverview: async (): Promise<AnalyticsOverview> => {
    return fetchApi<AnalyticsOverview>('/analytics/overview');
  },

  // Send rejection summary
  sendRejectionSummary: async (): Promise<void> => {
    return fetchApi<void>('/analytics/rejection-summary', {
      method: 'POST',
    });
  },
};

// ============================================
// EXPORT ALL APIs
// ============================================
export const api = {
  candidates: candidateApi,
  interviews: interviewApi,
  slots: slotsApi,
  panelists: panelistApi,
  analytics: analyticsApi,
};

export default api;
