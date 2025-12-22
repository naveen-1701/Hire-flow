// Candidates API - Azure Functions
import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { v4 as uuidv4 } from 'uuid';
import { CosmosRepository, CONTAINERS } from '../services/cosmosDb.js';
import { Candidate, Stage, Priority, ApiResponse } from '../types.js';

// Repository instance
const candidateRepo = new CosmosRepository<Candidate>(CONTAINERS.CANDIDATES);

/**
 * Calculate priority based on last working day
 */
function calculatePriority(lwdStr: string): Priority {
  const lwd = new Date(lwdStr);
  const today = new Date();
  const diffTime = lwd.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 15) return Priority.P1;
  if (diffDays <= 30) return Priority.P2;
  return Priority.P3;
}

/**
 * GET /api/candidates - Get all candidates
 * GET /api/candidates?stage=Screening - Get candidates by stage
 */
async function getCandidates(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  try {
    const stage = request.query.get('stage');
    
    let candidates: Candidate[];
    if (stage) {
      candidates = await candidateRepo.queryByField('stage', stage);
    } else {
      candidates = await candidateRepo.getAll();
    }

    // Recalculate priority for each candidate
    candidates = candidates.map(c => ({
      ...c,
      priority: calculatePriority(c.lastWorkingDay)
    }));

    return {
      status: 200,
      jsonBody: candidates
    };
  } catch (error: any) {
    context.error('Error getting candidates:', error);
    return {
      status: 500,
      jsonBody: { success: false, error: error.message } as ApiResponse<null>
    };
  }
}

/**
 * GET /api/candidates/archived - Get archived candidates
 */
async function getArchivedCandidates(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  try {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const sixMonthsAgoStr = sixMonthsAgo.toISOString().split('T')[0];

    const querySpec = {
      query: `SELECT * FROM c WHERE c.stage = @rejected OR c.appliedDate < @sixMonthsAgo`,
      parameters: [
        { name: '@rejected', value: Stage.Rejected },
        { name: '@sixMonthsAgo', value: sixMonthsAgoStr }
      ]
    };

    const candidates = await candidateRepo.query(querySpec);
    return {
      status: 200,
      jsonBody: candidates
    };
  } catch (error: any) {
    context.error('Error getting archived candidates:', error);
    return {
      status: 500,
      jsonBody: { success: false, error: error.message } as ApiResponse<null>
    };
  }
}

/**
 * GET /api/candidates/{id} - Get candidate by ID
 */
async function getCandidateById(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  try {
    const id = request.params.id;
    if (!id) {
      return {
        status: 400,
        jsonBody: { success: false, error: 'Candidate ID is required' } as ApiResponse<null>
      };
    }

    const candidate = await candidateRepo.read(id);
    if (!candidate) {
      return {
        status: 404,
        jsonBody: { success: false, error: 'Candidate not found' } as ApiResponse<null>
      };
    }

    return {
      status: 200,
      jsonBody: {
        ...candidate,
        priority: calculatePriority(candidate.lastWorkingDay)
      }
    };
  } catch (error: any) {
    context.error('Error getting candidate:', error);
    return {
      status: 500,
      jsonBody: { success: false, error: error.message } as ApiResponse<null>
    };
  }
}

/**
 * POST /api/candidates - Create new candidate
 */
async function createCandidate(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  try {
    const body = await request.json() as Omit<Candidate, 'id'>;
    
    // Generate ID with prefix
    const timestamp = Date.now();
    const id = `CD-BID-${timestamp}`;
    
    const candidate: Candidate = {
      ...body,
      id,
      priority: calculatePriority(body.lastWorkingDay),
      appliedDate: body.appliedDate || new Date().toISOString().split('T')[0],
      stage: body.stage || Stage.Screening,
    };

    const created = await candidateRepo.create(candidate);
    return {
      status: 201,
      jsonBody: created
    };
  } catch (error: any) {
    context.error('Error creating candidate:', error);
    return {
      status: 500,
      jsonBody: { success: false, error: error.message } as ApiResponse<null>
    };
  }
}

/**
 * POST /api/candidates/bulk - Bulk import candidates
 */
async function bulkImportCandidates(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  try {
    const body = await request.json() as Omit<Candidate, 'id'>[];
    
    const candidates: Candidate[] = body.map((c, index) => {
      const timestamp = Date.now() + index;
      return {
        ...c,
        id: `CD-BID-${timestamp}`,
        priority: calculatePriority(c.lastWorkingDay),
        appliedDate: c.appliedDate || new Date().toISOString().split('T')[0],
        stage: c.stage || Stage.Screening,
      };
    });

    const created = await candidateRepo.bulkCreate(candidates);
    return {
      status: 201,
      jsonBody: created
    };
  } catch (error: any) {
    context.error('Error bulk importing candidates:', error);
    return {
      status: 500,
      jsonBody: { success: false, error: error.message } as ApiResponse<null>
    };
  }
}

/**
 * PUT /api/candidates/{id} - Update candidate
 */
async function updateCandidate(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  try {
    const id = request.params.id;
    if (!id) {
      return {
        status: 400,
        jsonBody: { success: false, error: 'Candidate ID is required' } as ApiResponse<null>
      };
    }

    const body = await request.json() as Partial<Candidate>;
    
    // Recalculate priority if lastWorkingDay changed
    if (body.lastWorkingDay) {
      body.priority = calculatePriority(body.lastWorkingDay);
    }

    const updated = await candidateRepo.update(id, body);
    return {
      status: 200,
      jsonBody: updated
    };
  } catch (error: any) {
    context.error('Error updating candidate:', error);
    return {
      status: error.message.includes('not found') ? 404 : 500,
      jsonBody: { success: false, error: error.message } as ApiResponse<null>
    };
  }
}

/**
 * DELETE /api/candidates/{id} - Delete candidate
 */
async function deleteCandidate(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  try {
    const id = request.params.id;
    if (!id) {
      return {
        status: 400,
        jsonBody: { success: false, error: 'Candidate ID is required' } as ApiResponse<null>
      };
    }

    await candidateRepo.delete(id);
    return {
      status: 204,
      body: undefined
    };
  } catch (error: any) {
    context.error('Error deleting candidate:', error);
    return {
      status: 500,
      jsonBody: { success: false, error: error.message } as ApiResponse<null>
    };
  }
}

/**
 * PATCH /api/candidates/{id}/stage - Update candidate stage
 */
async function updateCandidateStage(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  try {
    const id = request.params.id;
    if (!id) {
      return {
        status: 400,
        jsonBody: { success: false, error: 'Candidate ID is required' } as ApiResponse<null>
      };
    }

    const body = await request.json() as { stage: Stage; rejectionRound?: string };
    
    const updateData: Partial<Candidate> = {
      stage: body.stage,
    };

    if (body.stage === Stage.Rejected) {
      updateData.rejectionRound = body.rejectionRound as any;
      updateData.rejectedDate = new Date().toISOString().split('T')[0];
    }

    const updated = await candidateRepo.update(id, updateData);
    return {
      status: 200,
      jsonBody: updated
    };
  } catch (error: any) {
    context.error('Error updating candidate stage:', error);
    return {
      status: error.message.includes('not found') ? 404 : 500,
      jsonBody: { success: false, error: error.message } as ApiResponse<null>
    };
  }
}

/**
 * POST /api/candidates/{id}/restore - Restore archived candidate
 */
async function restoreCandidate(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  try {
    const id = request.params.id;
    if (!id) {
      return {
        status: 400,
        jsonBody: { success: false, error: 'Candidate ID is required' } as ApiResponse<null>
      };
    }

    const updated = await candidateRepo.update(id, {
      stage: Stage.Screening,
      rejectedDate: undefined,
      rejectionRound: undefined,
      appliedDate: new Date().toISOString().split('T')[0],
    });

    return {
      status: 200,
      jsonBody: updated
    };
  } catch (error: any) {
    context.error('Error restoring candidate:', error);
    return {
      status: error.message.includes('not found') ? 404 : 500,
      jsonBody: { success: false, error: error.message } as ApiResponse<null>
    };
  }
}

// Register HTTP triggers
app.http('getCandidates', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'candidates',
  handler: getCandidates
});

app.http('getCandidateById', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'candidates/{id}',
  handler: getCandidateById
});

app.http('getArchivedCandidates', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'candidates/archived',
  handler: getArchivedCandidates
});

app.http('createCandidate', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'candidates',
  handler: createCandidate
});

app.http('bulkImportCandidates', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'candidates/bulk',
  handler: bulkImportCandidates
});

app.http('updateCandidate', {
  methods: ['PUT'],
  authLevel: 'anonymous',
  route: 'candidates/{id}',
  handler: updateCandidate
});

app.http('deleteCandidate', {
  methods: ['DELETE'],
  authLevel: 'anonymous',
  route: 'candidates/{id}',
  handler: deleteCandidate
});

app.http('updateCandidateStage', {
  methods: ['PATCH'],
  authLevel: 'anonymous',
  route: 'candidates/{id}/stage',
  handler: updateCandidateStage
});

app.http('restoreCandidate', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'candidates/{id}/restore',
  handler: restoreCandidate
});
