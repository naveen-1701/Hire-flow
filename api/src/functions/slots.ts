// Interview Slots API - Azure Functions
import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { v4 as uuidv4 } from 'uuid';
import { CosmosRepository, CONTAINERS } from '../services/cosmosDb.js';
import { InterviewSlot, ScreeningType, Skillset, ApiResponse } from '../types.js';

// Repository instance
const slotRepo = new CosmosRepository<InterviewSlot>(CONTAINERS.SLOTS);

/**
 * GET /api/slots - Get all slots
 * GET /api/slots?interviewer=xxx - Get slots by interviewer
 */
async function getSlots(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  try {
    const interviewer = request.query.get('interviewer');
    
    let slots: InterviewSlot[];
    if (interviewer) {
      slots = await slotRepo.queryByField('interviewer', interviewer);
    } else {
      slots = await slotRepo.getAll();
    }

    // Sort by date and time
    slots.sort((a, b) => {
      const dateCompare = a.date.localeCompare(b.date);
      if (dateCompare !== 0) return dateCompare;
      return a.timeStart.localeCompare(b.timeStart);
    });

    return {
      status: 200,
      jsonBody: slots
    };
  } catch (error: any) {
    context.error('Error getting slots:', error);
    return {
      status: 500,
      jsonBody: { success: false, error: error.message } as ApiResponse<null>
    };
  }
}

/**
 * GET /api/slots/available - Get available slots with filtering
 */
async function getAvailableSlots(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  try {
    const type = request.query.get('type') as ScreeningType | null;
    const skillset = request.query.get('skillset') as Skillset | null;
    
    const today = new Date().toISOString().split('T')[0];
    
    let query = `SELECT * FROM c WHERE c.isAvailable = true AND c.date >= @today`;
    const parameters: any[] = [{ name: '@today', value: today }];

    if (type) {
      query += ` AND c.type = @type`;
      parameters.push({ name: '@type', value: type });
    }

    if (skillset) {
      query += ` AND (c.skillset = @skillset OR c.skillset = @all)`;
      parameters.push({ name: '@skillset', value: skillset });
      parameters.push({ name: '@all', value: 'All' });
    }

    query += ` ORDER BY c.date ASC, c.timeStart ASC`;

    const slots = await slotRepo.query({ query, parameters });

    return {
      status: 200,
      jsonBody: slots
    };
  } catch (error: any) {
    context.error('Error getting available slots:', error);
    return {
      status: 500,
      jsonBody: { success: false, error: error.message } as ApiResponse<null>
    };
  }
}

/**
 * GET /api/slots/{id} - Get slot by ID
 */
async function getSlotById(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  try {
    const id = request.params.id;
    if (!id) {
      return {
        status: 400,
        jsonBody: { success: false, error: 'Slot ID is required' } as ApiResponse<null>
      };
    }

    const slot = await slotRepo.read(id);
    if (!slot) {
      return {
        status: 404,
        jsonBody: { success: false, error: 'Slot not found' } as ApiResponse<null>
      };
    }

    return {
      status: 200,
      jsonBody: slot
    };
  } catch (error: any) {
    context.error('Error getting slot:', error);
    return {
      status: 500,
      jsonBody: { success: false, error: error.message } as ApiResponse<null>
    };
  }
}

/**
 * POST /api/slots - Create new slot
 */
async function createSlot(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  try {
    const body = await request.json() as Omit<InterviewSlot, 'id'>;
    
    const slot: InterviewSlot = {
      ...body,
      id: uuidv4(),
      isAvailable: body.isAvailable !== false, // Default to true
    };

    const created = await slotRepo.create(slot);
    return {
      status: 201,
      jsonBody: created
    };
  } catch (error: any) {
    context.error('Error creating slot:', error);
    return {
      status: 500,
      jsonBody: { success: false, error: error.message } as ApiResponse<null>
    };
  }
}

/**
 * PUT /api/slots/{id} - Update slot
 */
async function updateSlot(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  try {
    const id = request.params.id;
    if (!id) {
      return {
        status: 400,
        jsonBody: { success: false, error: 'Slot ID is required' } as ApiResponse<null>
      };
    }

    const body = await request.json() as Partial<InterviewSlot>;
    const updated = await slotRepo.update(id, body);
    
    return {
      status: 200,
      jsonBody: updated
    };
  } catch (error: any) {
    context.error('Error updating slot:', error);
    return {
      status: error.message.includes('not found') ? 404 : 500,
      jsonBody: { success: false, error: error.message } as ApiResponse<null>
    };
  }
}

/**
 * DELETE /api/slots/{id} - Delete slot
 */
async function deleteSlot(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  try {
    const id = request.params.id;
    if (!id) {
      return {
        status: 400,
        jsonBody: { success: false, error: 'Slot ID is required' } as ApiResponse<null>
      };
    }

    await slotRepo.delete(id);
    return {
      status: 204,
      body: undefined
    };
  } catch (error: any) {
    context.error('Error deleting slot:', error);
    return {
      status: 500,
      jsonBody: { success: false, error: error.message } as ApiResponse<null>
    };
  }
}

/**
 * POST /api/slots/{id}/book - Book a slot
 */
async function bookSlot(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  try {
    const id = request.params.id;
    if (!id) {
      return {
        status: 400,
        jsonBody: { success: false, error: 'Slot ID is required' } as ApiResponse<null>
      };
    }

    const slot = await slotRepo.read(id);
    if (!slot) {
      return {
        status: 404,
        jsonBody: { success: false, error: 'Slot not found' } as ApiResponse<null>
      };
    }

    if (!slot.isAvailable) {
      return {
        status: 409,
        jsonBody: { success: false, error: 'Slot is already booked' } as ApiResponse<null>
      };
    }

    const updated = await slotRepo.update(id, { isAvailable: false });
    
    return {
      status: 200,
      jsonBody: updated
    };
  } catch (error: any) {
    context.error('Error booking slot:', error);
    return {
      status: 500,
      jsonBody: { success: false, error: error.message } as ApiResponse<null>
    };
  }
}

// Register HTTP triggers
app.http('getSlots', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'slots',
  handler: getSlots
});

app.http('getAvailableSlots', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'slots/available',
  handler: getAvailableSlots
});

app.http('getSlotById', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'slots/{id}',
  handler: getSlotById
});

app.http('createSlot', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'slots',
  handler: createSlot
});

app.http('updateSlot', {
  methods: ['PUT'],
  authLevel: 'anonymous',
  route: 'slots/{id}',
  handler: updateSlot
});

app.http('deleteSlot', {
  methods: ['DELETE'],
  authLevel: 'anonymous',
  route: 'slots/{id}',
  handler: deleteSlot
});

app.http('bookSlot', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'slots/{id}/book',
  handler: bookSlot
});
