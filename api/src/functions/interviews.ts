// Interviews API - Azure Functions
import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { v4 as uuidv4 } from 'uuid';
import { CosmosRepository, CONTAINERS } from '../services/cosmosDb.js';
import { Interview, InterviewSlot, ScreeningType, ApiResponse } from '../types.js';

// Repository instances
const interviewRepo = new CosmosRepository<Interview>(CONTAINERS.INTERVIEWS);
const slotRepo = new CosmosRepository<InterviewSlot>(CONTAINERS.SLOTS);

/**
 * Generate a mock Teams meeting link
 */
function generateMeetingLink(): string {
  const meetingId = uuidv4().substring(0, 8);
  return `https://teams.microsoft.com/l/meetup-join/hireflow-${meetingId}`;
}

/**
 * GET /api/interviews - Get all interviews
 * GET /api/interviews?candidateId=xxx - Get interviews by candidate
 */
async function getInterviews(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  try {
    const candidateId = request.query.get('candidateId');
    
    let interviews: Interview[];
    if (candidateId) {
      interviews = await interviewRepo.queryByField('candidateId', candidateId);
    } else {
      interviews = await interviewRepo.getAll();
    }

    // Sort by date descending
    interviews.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return {
      status: 200,
      jsonBody: interviews
    };
  } catch (error: any) {
    context.error('Error getting interviews:', error);
    return {
      status: 500,
      jsonBody: { success: false, error: error.message } as ApiResponse<null>
    };
  }
}

/**
 * GET /api/interviews/today - Get today's interviews
 */
async function getTodaysInterviews(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  try {
    const today = new Date().toISOString().split('T')[0];
    
    const querySpec = {
      query: `SELECT * FROM c WHERE c.date = @today AND c.status = @status`,
      parameters: [
        { name: '@today', value: today },
        { name: '@status', value: 'Scheduled' }
      ]
    };

    const interviews = await interviewRepo.query(querySpec);
    return {
      status: 200,
      jsonBody: interviews
    };
  } catch (error: any) {
    context.error('Error getting today\'s interviews:', error);
    return {
      status: 500,
      jsonBody: { success: false, error: error.message } as ApiResponse<null>
    };
  }
}

/**
 * GET /api/interviews/{id} - Get interview by ID
 */
async function getInterviewById(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  try {
    const id = request.params.id;
    if (!id) {
      return {
        status: 400,
        jsonBody: { success: false, error: 'Interview ID is required' } as ApiResponse<null>
      };
    }

    const interview = await interviewRepo.read(id);
    if (!interview) {
      return {
        status: 404,
        jsonBody: { success: false, error: 'Interview not found' } as ApiResponse<null>
      };
    }

    return {
      status: 200,
      jsonBody: interview
    };
  } catch (error: any) {
    context.error('Error getting interview:', error);
    return {
      status: 500,
      jsonBody: { success: false, error: error.message } as ApiResponse<null>
    };
  }
}

/**
 * POST /api/interviews - Schedule new interview
 */
async function scheduleInterview(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  try {
    const body = await request.json() as Omit<Interview, 'id' | 'meetingLink'>;
    
    const interview: Interview = {
      ...body,
      id: `INT-${Date.now()}`,
      meetingLink: generateMeetingLink(),
      status: 'Scheduled',
      candidateReminderSent: false,
      panelistReminderSent: false,
    };

    const created = await interviewRepo.create(interview);

    // TODO: Send email notifications here (integrate with Azure Communication Services)
    context.log(`Interview scheduled: ${created.id} for candidate ${created.candidateName}`);

    return {
      status: 201,
      jsonBody: created
    };
  } catch (error: any) {
    context.error('Error scheduling interview:', error);
    return {
      status: 500,
      jsonBody: { success: false, error: error.message } as ApiResponse<null>
    };
  }
}

/**
 * PUT /api/interviews/{id} - Update interview
 */
async function updateInterview(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  try {
    const id = request.params.id;
    if (!id) {
      return {
        status: 400,
        jsonBody: { success: false, error: 'Interview ID is required' } as ApiResponse<null>
      };
    }

    const body = await request.json() as Partial<Interview>;
    const updated = await interviewRepo.update(id, body);
    
    return {
      status: 200,
      jsonBody: updated
    };
  } catch (error: any) {
    context.error('Error updating interview:', error);
    return {
      status: error.message.includes('not found') ? 404 : 500,
      jsonBody: { success: false, error: error.message } as ApiResponse<null>
    };
  }
}

/**
 * POST /api/interviews/{id}/cancel - Cancel interview
 */
async function cancelInterview(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  try {
    const id = request.params.id;
    if (!id) {
      return {
        status: 400,
        jsonBody: { success: false, error: 'Interview ID is required' } as ApiResponse<null>
      };
    }

    const updated = await interviewRepo.update(id, { status: 'Cancelled' });
    
    // TODO: Send cancellation notifications
    context.log(`Interview cancelled: ${id}`);

    return {
      status: 200,
      jsonBody: updated
    };
  } catch (error: any) {
    context.error('Error cancelling interview:', error);
    return {
      status: error.message.includes('not found') ? 404 : 500,
      jsonBody: { success: false, error: error.message } as ApiResponse<null>
    };
  }
}

/**
 * POST /api/interviews/{id}/complete - Complete interview
 */
async function completeInterview(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  try {
    const id = request.params.id;
    if (!id) {
      return {
        status: 400,
        jsonBody: { success: false, error: 'Interview ID is required' } as ApiResponse<null>
      };
    }

    const body = await request.json() as { feedback?: string };
    const updated = await interviewRepo.update(id, { 
      status: 'Completed',
      feedback: body.feedback 
    });
    
    return {
      status: 200,
      jsonBody: updated
    };
  } catch (error: any) {
    context.error('Error completing interview:', error);
    return {
      status: error.message.includes('not found') ? 404 : 500,
      jsonBody: { success: false, error: error.message } as ApiResponse<null>
    };
  }
}

/**
 * POST /api/interviews/{id}/remind - Send reminder
 */
async function sendInterviewReminder(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  try {
    const id = request.params.id;
    if (!id) {
      return {
        status: 400,
        jsonBody: { success: false, error: 'Interview ID is required' } as ApiResponse<null>
      };
    }

    const body = await request.json() as { type: 'candidate' | 'panelist' };
    
    const updateField = body.type === 'candidate' 
      ? { candidateReminderSent: true }
      : { panelistReminderSent: true };
    
    await interviewRepo.update(id, updateField);
    
    // TODO: Send actual reminder email via Azure Communication Services
    context.log(`Reminder sent for interview ${id} to ${body.type}`);

    return {
      status: 200,
      jsonBody: { success: true, message: `Reminder sent to ${body.type}` }
    };
  } catch (error: any) {
    context.error('Error sending reminder:', error);
    return {
      status: 500,
      jsonBody: { success: false, error: error.message } as ApiResponse<null>
    };
  }
}

// Register HTTP triggers
app.http('getInterviews', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'interviews',
  handler: getInterviews
});

app.http('getTodaysInterviews', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'interviews/today',
  handler: getTodaysInterviews
});

app.http('getInterviewById', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'interviews/{id}',
  handler: getInterviewById
});

app.http('scheduleInterview', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'interviews',
  handler: scheduleInterview
});

app.http('updateInterview', {
  methods: ['PUT'],
  authLevel: 'anonymous',
  route: 'interviews/{id}',
  handler: updateInterview
});

app.http('cancelInterview', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'interviews/{id}/cancel',
  handler: cancelInterview
});

app.http('completeInterview', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'interviews/{id}/complete',
  handler: completeInterview
});

app.http('sendInterviewReminder', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'interviews/{id}/remind',
  handler: sendInterviewReminder
});
