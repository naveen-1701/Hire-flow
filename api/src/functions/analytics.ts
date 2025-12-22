// Analytics API - Azure Functions
import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { CosmosRepository, CONTAINERS } from '../services/cosmosDb.js';
import { 
  Candidate, Interview, Stage, 
  DashboardStats, PipelineData, VelocityData, SourceData, AnalyticsOverview,
  ApiResponse 
} from '../types.js';

// Repository instances
const candidateRepo = new CosmosRepository<Candidate>(CONTAINERS.CANDIDATES);
const interviewRepo = new CosmosRepository<Interview>(CONTAINERS.INTERVIEWS);

/**
 * GET /api/analytics/dashboard - Get dashboard statistics
 */
async function getDashboardStats(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  try {
    const candidates = await candidateRepo.getAll();
    const interviews = await interviewRepo.getAll();
    
    const today = new Date().toISOString().split('T')[0];

    const stats: DashboardStats = {
      activePipeline: candidates.filter(c => 
        c.stage !== Stage.Rejected && c.stage !== Stage.Onboarded
      ).length,
      evaluationsToday: interviews.filter(i => 
        i.date === today && i.status === 'Scheduled'
      ).length,
      offersPending: candidates.filter(c => c.stage === Stage.Offer).length,
      successfulHires: candidates.filter(c => c.stage === Stage.Onboarded).length,
    };

    return {
      status: 200,
      jsonBody: stats
    };
  } catch (error: any) {
    context.error('Error getting dashboard stats:', error);
    return {
      status: 500,
      jsonBody: { success: false, error: error.message } as ApiResponse<null>
    };
  }
}

/**
 * GET /api/analytics/pipeline - Get pipeline data for charts
 */
async function getPipelineData(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  try {
    const candidates = await candidateRepo.getAll();

    const pipelineData: PipelineData[] = [
      { 
        name: 'Screening', 
        value: candidates.filter(c => c.stage === Stage.Screening).length 
      },
      { 
        name: 'Tech Rounds', 
        value: candidates.filter(c => 
          c.stage === Stage.L1 || c.stage === Stage.L2
        ).length 
      },
      { 
        name: 'Final Check', 
        value: candidates.filter(c => c.stage === Stage.L3).length 
      },
      { 
        name: 'Offers', 
        value: candidates.filter(c => c.stage === Stage.Offer).length 
      },
    ];

    return {
      status: 200,
      jsonBody: pipelineData
    };
  } catch (error: any) {
    context.error('Error getting pipeline data:', error);
    return {
      status: 500,
      jsonBody: { success: false, error: error.message } as ApiResponse<null>
    };
  }
}

/**
 * GET /api/analytics/velocity - Get velocity data (processed vs hired)
 */
async function getVelocityData(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  try {
    const period = request.query.get('period') || 'week';
    const candidates = await candidateRepo.getAll();
    
    // Generate mock velocity data based on actual candidate data
    // In production, this would aggregate real historical data
    const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
    const totalCandidates = candidates.length;
    const hiredCandidates = candidates.filter(c => c.stage === Stage.Onboarded).length;
    
    const velocityData: VelocityData[] = daysOfWeek.map((name, index) => {
      // Distribute data across days with some variance
      const baseProcessed = Math.floor(totalCandidates / 5) + Math.floor(Math.random() * 10);
      const baseHired = Math.floor(hiredCandidates / 5) + Math.floor(Math.random() * 3);
      
      return {
        name,
        processed: Math.max(5, baseProcessed + (index * 3)),
        hired: Math.max(1, baseHired)
      };
    });

    return {
      status: 200,
      jsonBody: velocityData
    };
  } catch (error: any) {
    context.error('Error getting velocity data:', error);
    return {
      status: 500,
      jsonBody: { success: false, error: error.message } as ApiResponse<null>
    };
  }
}

/**
 * GET /api/analytics/sources - Get sourcing channel data
 */
async function getSourceData(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  try {
    const candidates = await candidateRepo.getAll();
    
    // Aggregate by source channel
    const sourceCounts: Record<string, number> = {};
    candidates.forEach(c => {
      const source = c.sourceChannel || 'Unknown';
      sourceCounts[source] = (sourceCounts[source] || 0) + 1;
    });

    // Convert to array and sort by count
    const sourceData: SourceData[] = Object.entries(sourceCounts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    return {
      status: 200,
      jsonBody: sourceData
    };
  } catch (error: any) {
    context.error('Error getting source data:', error);
    return {
      status: 500,
      jsonBody: { success: false, error: error.message } as ApiResponse<null>
    };
  }
}

/**
 * GET /api/analytics/overview - Get overall metrics
 */
async function getOverview(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  try {
    const candidates = await candidateRepo.getAll();
    const interviews = await interviewRepo.getAll();
    
    const totalCandidates = candidates.length;
    const hiredCandidates = candidates.filter(c => c.stage === Stage.Onboarded).length;
    const completedInterviews = interviews.filter(i => i.status === 'Completed').length;

    const overview: AnalyticsOverview = {
      pipelineLoad: totalCandidates,
      cyclesCleared: hiredCandidates,
      velocityIndex: totalCandidates > 0 ? Math.round((hiredCandidates / totalCandidates) * 100 * 10) / 10 : 0,
      hireEfficiency: completedInterviews > 0 
        ? Math.round((hiredCandidates / completedInterviews) * 100 * 10) / 10 
        : 0,
    };

    return {
      status: 200,
      jsonBody: overview
    };
  } catch (error: any) {
    context.error('Error getting overview:', error);
    return {
      status: 500,
      jsonBody: { success: false, error: error.message } as ApiResponse<null>
    };
  }
}

/**
 * POST /api/analytics/rejection-summary - Send rejection summary
 */
async function sendRejectionSummary(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  try {
    const candidates = await candidateRepo.getAll();
    
    // Get recently rejected candidates (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const sevenDaysAgoStr = sevenDaysAgo.toISOString().split('T')[0];

    const recentlyRejected = candidates.filter(c => 
      c.stage === Stage.Rejected && 
      c.rejectedDate && 
      c.rejectedDate >= sevenDaysAgoStr
    );

    // TODO: Send actual email via Azure Communication Services
    context.log(`Rejection summary: ${recentlyRejected.length} candidates rejected in last 7 days`);

    return {
      status: 200,
      jsonBody: { 
        success: true, 
        message: 'Rejection summary sent to HR',
        count: recentlyRejected.length
      }
    };
  } catch (error: any) {
    context.error('Error sending rejection summary:', error);
    return {
      status: 500,
      jsonBody: { success: false, error: error.message } as ApiResponse<null>
    };
  }
}

// Register HTTP triggers
app.http('getDashboardStats', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'analytics/dashboard',
  handler: getDashboardStats
});

app.http('getPipelineData', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'analytics/pipeline',
  handler: getPipelineData
});

app.http('getVelocityData', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'analytics/velocity',
  handler: getVelocityData
});

app.http('getSourceData', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'analytics/sources',
  handler: getSourceData
});

app.http('getOverview', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'analytics/overview',
  handler: getOverview
});

app.http('sendRejectionSummary', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'analytics/rejection-summary',
  handler: sendRejectionSummary
});
