// Panelists API - Azure Functions
import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { v4 as uuidv4 } from 'uuid';
import { CosmosRepository, CONTAINERS } from '../services/cosmosDb.js';
import { Panelist, Skillset, ApiResponse } from '../types.js';

// Repository instance
const panelistRepo = new CosmosRepository<Panelist>(CONTAINERS.PANELISTS);

/**
 * GET /api/panelists - Get all panelists
 * GET /api/panelists?skillset=xxx - Get panelists by skillset
 */
async function getPanelists(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  try {
    const skillset = request.query.get('skillset') as Skillset | null;
    
    let panelists: Panelist[];
    if (skillset) {
      const querySpec = {
        query: `SELECT * FROM c WHERE c.skillset = @skillset OR c.skillset = @all`,
        parameters: [
          { name: '@skillset', value: skillset },
          { name: '@all', value: 'All' }
        ]
      };
      panelists = await panelistRepo.query(querySpec);
    } else {
      panelists = await panelistRepo.getAll();
    }

    // Sort alphabetically by name
    panelists.sort((a, b) => a.name.localeCompare(b.name));

    return {
      status: 200,
      jsonBody: panelists
    };
  } catch (error: any) {
    context.error('Error getting panelists:', error);
    return {
      status: 500,
      jsonBody: { success: false, error: error.message } as ApiResponse<null>
    };
  }
}

/**
 * GET /api/panelists/{id} - Get panelist by ID
 */
async function getPanelistById(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  try {
    const id = request.params.id;
    if (!id) {
      return {
        status: 400,
        jsonBody: { success: false, error: 'Panelist ID is required' } as ApiResponse<null>
      };
    }

    const panelist = await panelistRepo.read(id);
    if (!panelist) {
      return {
        status: 404,
        jsonBody: { success: false, error: 'Panelist not found' } as ApiResponse<null>
      };
    }

    return {
      status: 200,
      jsonBody: panelist
    };
  } catch (error: any) {
    context.error('Error getting panelist:', error);
    return {
      status: 500,
      jsonBody: { success: false, error: error.message } as ApiResponse<null>
    };
  }
}

/**
 * POST /api/panelists - Create new panelist
 */
async function createPanelist(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  try {
    const body = await request.json() as Omit<Panelist, 'id'>;
    
    const panelist: Panelist = {
      ...body,
      id: `P-${String(Date.now()).slice(-6)}`,
    };

    const created = await panelistRepo.create(panelist);
    return {
      status: 201,
      jsonBody: created
    };
  } catch (error: any) {
    context.error('Error creating panelist:', error);
    return {
      status: 500,
      jsonBody: { success: false, error: error.message } as ApiResponse<null>
    };
  }
}

/**
 * PUT /api/panelists/{id} - Update panelist
 */
async function updatePanelist(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  try {
    const id = request.params.id;
    if (!id) {
      return {
        status: 400,
        jsonBody: { success: false, error: 'Panelist ID is required' } as ApiResponse<null>
      };
    }

    const body = await request.json() as Partial<Panelist>;
    const updated = await panelistRepo.update(id, body);
    
    return {
      status: 200,
      jsonBody: updated
    };
  } catch (error: any) {
    context.error('Error updating panelist:', error);
    return {
      status: error.message.includes('not found') ? 404 : 500,
      jsonBody: { success: false, error: error.message } as ApiResponse<null>
    };
  }
}

/**
 * DELETE /api/panelists/{id} - Delete panelist
 */
async function deletePanelist(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  try {
    const id = request.params.id;
    if (!id) {
      return {
        status: 400,
        jsonBody: { success: false, error: 'Panelist ID is required' } as ApiResponse<null>
      };
    }

    await panelistRepo.delete(id);
    return {
      status: 204,
      body: undefined
    };
  } catch (error: any) {
    context.error('Error deleting panelist:', error);
    return {
      status: 500,
      jsonBody: { success: false, error: error.message } as ApiResponse<null>
    };
  }
}

/**
 * POST /api/panelists/{id}/remind - Send reminder to panelist
 */
async function sendPanelistReminder(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  try {
    const id = request.params.id;
    if (!id) {
      return {
        status: 400,
        jsonBody: { success: false, error: 'Panelist ID is required' } as ApiResponse<null>
      };
    }

    const panelist = await panelistRepo.read(id);
    if (!panelist) {
      return {
        status: 404,
        jsonBody: { success: false, error: 'Panelist not found' } as ApiResponse<null>
      };
    }

    // TODO: Send actual reminder email via Azure Communication Services
    context.log(`Reminder sent to panelist: ${panelist.name} (${panelist.email || 'no email'})`);

    return {
      status: 200,
      jsonBody: { success: true, message: `Reminder sent to ${panelist.name}` }
    };
  } catch (error: any) {
    context.error('Error sending panelist reminder:', error);
    return {
      status: 500,
      jsonBody: { success: false, error: error.message } as ApiResponse<null>
    };
  }
}

/**
 * POST /api/panelists/broadcast-reminders - Send reminders to all panelists
 */
async function broadcastReminders(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  try {
    const panelists = await panelistRepo.getAll();
    
    // TODO: Send actual reminder emails via Azure Communication Services
    context.log(`Broadcasting reminders to ${panelists.length} panelists`);

    return {
      status: 200,
      jsonBody: { 
        success: true, 
        message: `Reminders sent to ${panelists.length} panelists`,
        count: panelists.length
      }
    };
  } catch (error: any) {
    context.error('Error broadcasting reminders:', error);
    return {
      status: 500,
      jsonBody: { success: false, error: error.message } as ApiResponse<null>
    };
  }
}

// Register HTTP triggers
app.http('getPanelists', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'panelists',
  handler: getPanelists
});

app.http('getPanelistById', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'panelists/{id}',
  handler: getPanelistById
});

app.http('createPanelist', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'panelists',
  handler: createPanelist
});

app.http('updatePanelist', {
  methods: ['PUT'],
  authLevel: 'anonymous',
  route: 'panelists/{id}',
  handler: updatePanelist
});

app.http('deletePanelist', {
  methods: ['DELETE'],
  authLevel: 'anonymous',
  route: 'panelists/{id}',
  handler: deletePanelist
});

app.http('sendPanelistReminder', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'panelists/{id}/remind',
  handler: sendPanelistReminder
});

app.http('broadcastReminders', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'panelists/broadcast-reminders',
  handler: broadcastReminders
});
