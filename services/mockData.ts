/**
 * @deprecated This file is deprecated. All pages now use the API service (./api.ts) instead.
 * This file is kept for reference only and will be removed in a future update.
 * For data, use the Azure Functions backend via the api.ts service layer.
 */

import { Candidate, Stage, Priority, InterviewSlot, Panelist, Interview } from '../types';

const today = new Date();
const addDays = (days: number) => {
  const d = new Date(today);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
};

export const candidates: Candidate[] = [
  {
    id: 'CD-BID-100016',
    name: 'Payal Kumari Narnoli',
    email: 'payalnarnoli.91@gmail.com',
    mobile: '8867685782',
    skillset: 'Skill 1',
    totalExp: 4.5,
    relevantExp: 3.2,
    servingNotice: 'Yes',
    lastWorkingDay: addDays(10),
    currentLocation: 'Bangalore',
    preferredLocation: 'Bangalore',
    stage: Stage.Screening,
    priority: Priority.P1,
    sourceChannel: 'LinkedIn',
    sourcer: 'Manoj K',
    appliedDate: '2023-11-01',
    comments: 'Detail-oriented analyst with BFS experience.',
  },
  {
    id: 'CD-BID-100017',
    name: 'Ramendra Bharadwaj',
    email: 'ramendra.b@example.com',
    mobile: '9928449922',
    skillset: 'Skill 2',
    totalExp: 8.0,
    relevantExp: 6.5,
    servingNotice: 'No',
    lastWorkingDay: addDays(60),
    currentLocation: 'Gurugram',
    preferredLocation: 'Remote',
    stage: Stage.Rejected,
    rejectionRound: 'L1',
    priority: Priority.P3,
    sourceChannel: 'Naukri',
    sourcer: 'Anita R',
    appliedDate: '2023-10-28',
    rejectedDate: addDays(-2),
    comments: 'Technical skills did not match requirements for L1.'
  },
  {
    id: 'CD-BID-100018',
    name: 'Sachin M M',
    email: 'sachin.mm@example.com',
    mobile: '7975629111',
    skillset: 'Skill 3',
    totalExp: 6.2,
    relevantExp: 5.0,
    servingNotice: 'Already Served',
    lastWorkingDay: addDays(-5),
    nextJoiningDate: addDays(15),
    currentLocation: 'Bengaluru',
    preferredLocation: 'Bengaluru',
    stage: Stage.L1,
    priority: Priority.P1,
    sourceChannel: 'Employee Referral',
    sourcer: 'Sarah L',
    appliedDate: '2023-10-25',
  }
];

export const panelists: Panelist[] = [
  { id: 'P-001', name: 'Manoj K', designation: 'Senior Technical Lead', skillset: 'All' },
  { id: 'P-002', name: 'Sarah L', designation: 'Technical Architect', skillset: 'Skill 1' },
  { id: 'P-003', name: 'Anita R', designation: 'Product Manager', skillset: 'Skill 2' },
  { id: 'P-004', name: 'John D', designation: 'QA Lead', skillset: 'Skill 3' }
];

export const interviewSlots: InterviewSlot[] = [
  { id: '1', date: addDays(1), timeStart: '09:00', timeEnd: '10:00', interviewer: 'Manoj K', isAvailable: true, type: 'IS', skillset: 'All' },
  { id: '2', date: addDays(1), timeStart: '10:00', timeEnd: '11:00', interviewer: 'Manoj K', isAvailable: true, type: 'IS', skillset: 'All' },
  { id: '3', date: addDays(2), timeStart: '11:00', timeEnd: '12:00', interviewer: 'Sarah L', isAvailable: true, type: 'L1', skillset: 'Skill 1' },
  { id: '4', date: addDays(2), timeStart: '14:00', timeEnd: '15:00', interviewer: 'Anita R', isAvailable: true, type: 'L2', skillset: 'Skill 2' },
  { id: '5', date: addDays(3), timeStart: '16:00', timeEnd: '17:00', interviewer: 'John D', isAvailable: true, type: 'L1', skillset: 'Skill 3' },
];

export const mockInterviews: Interview[] = [
  {
    id: 'INT-101',
    candidateId: 'CD-BID-100016',
    candidateName: 'Payal Kumari Narnoli',
    candidateEmail: 'payalnarnoli.91@gmail.com',
    interviewerName: 'Manoj K',
    date: addDays(1),
    time: '09:00',
    roundType: 'IS',
    status: 'Scheduled',
    meetingLink: 'https://teams.microsoft.com/l/meetup-join/mock-id-101',
    candidateReminderSent: false,
    panelistReminderSent: false,
  }
];
