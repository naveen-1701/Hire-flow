// Type definitions for HireFlow API
// These mirror the frontend types but are used server-side

export enum Stage {
  Screening = 'Screening',
  L1 = 'L1 Round',
  L2 = 'L2 Round',
  L3 = 'L3 Round',
  Offer = 'Offer',
  Onboarded = 'Onboarded',
  Rejected = 'Rejected'
}

export enum Priority {
  P1 = 'P1', // High (<15 days)
  P2 = 'P2', // Medium (16-30 days)
  P3 = 'P3'  // Low (>30 days)
}

export type ServingNoticeStatus = 'Yes' | 'No' | 'Already Served';
export type ScreeningType = 'IS' | 'L1' | 'L2' | 'L3';
export type Skillset = 'Skill 1' | 'Skill 2' | 'Skill 3' | 'All';

export interface Candidate {
  id: string;
  name: string;
  email: string;
  mobile: string;
  skillset: string;
  totalExp: number;
  relevantExp: number;
  servingNotice: ServingNoticeStatus;
  lastWorkingDay: string;
  nextJoiningDate?: string;
  currentLocation: string;
  preferredLocation: string;
  stage: Stage;
  rejectionRound?: ScreeningType | 'Screening';
  sourceChannel: string;
  sourcer: string;
  priority: Priority;
  appliedDate: string;
  rejectedDate?: string;
  comments?: string;
  resumeFileName?: string;
  // Cosmos DB metadata
  _ts?: number;
  _etag?: string;
}

export interface InterviewSlot {
  id: string;
  date: string;
  timeStart: string;
  timeEnd: string;
  interviewer: string;
  isAvailable: boolean;
  type?: ScreeningType;
  skillset?: Skillset;
  // Cosmos DB metadata
  _ts?: number;
  _etag?: string;
}

export interface Panelist {
  id: string;
  name: string;
  designation: string;
  skillset: Skillset;
  email?: string;
  // Cosmos DB metadata
  _ts?: number;
  _etag?: string;
}

export interface Interview {
  id: string;
  candidateId: string;
  candidateName: string;
  candidateEmail: string;
  interviewerName: string;
  date: string;
  time: string;
  roundType: ScreeningType;
  status: 'Scheduled' | 'Completed' | 'Cancelled';
  meetingLink: string;
  candidateReminderSent: boolean;
  panelistReminderSent: boolean;
  feedback?: string;
  // Cosmos DB metadata
  _ts?: number;
  _etag?: string;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

// Analytics types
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
