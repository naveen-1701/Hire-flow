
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
  lastWorkingDay: string; // ISO date
  nextJoiningDate?: string; // ISO date
  currentLocation: string;
  preferredLocation: string;
  stage: Stage;
  rejectionRound?: ScreeningType | 'Screening'; // Track where the rejection happened
  sourceChannel: string;
  sourcer: string;
  priority: Priority;
  appliedDate: string;
  rejectedDate?: string; // ISO date
  comments?: string;
  resumeFileName?: string;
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
}

export interface Panelist {
  id: string;
  name: string;
  designation: string;
  skillset: Skillset;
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
}
