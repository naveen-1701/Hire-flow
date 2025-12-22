# HireFlow - Intelligent Hiring Platform

An intelligent hiring and recruitment management platform built with React, TypeScript, and Azure services.

## Architecture

```
Azure Static Web Apps (Free) - Frontend (React)
         |
         v
Azure Functions (Consumption) - Backend APIs
         |
         v
Azure Cosmos DB (Free Tier) - Database
```

## Features

- **Dashboard**: Real-time overview of hiring pipeline, evaluations, and metrics
- **Candidate Tracker**: Full candidate lifecycle management with stage tracking
- **Scheduling**: Interview scheduling with calendar integration
- **Screening**: Candidate screening and evaluation tools
- **Panel Availability**: Manage interviewer availability and slots
- **Analytics**: Comprehensive hiring metrics and visualizations
- **Archive**: Historical records of completed and rejected candidates

## Tech Stack

### Frontend
- React 19, TypeScript, Vite, React Router, Recharts, Lucide React

### Backend
- Azure Functions v4, TypeScript, Azure Cosmos DB

### Infrastructure
- Azure Static Web Apps (Free tier)
- Azure Functions (Consumption plan)
- Azure Cosmos DB (Free tier)
- Azure Application Insights
- Bicep IaC

## Getting Started

### Prerequisites
- Node.js 20+
- Azure CLI (for deployment)
- Azure Functions Core Tools (for local development)

### Local Development

1. Install frontend dependencies: `npm install`
2. Install API dependencies: `cd api && npm install`
3. Copy `api/local.settings.template.json` to `api/local.settings.json` and configure
4. Start the API: `cd api && npm run start`
5. Start the frontend: `npm run dev`
6. Open `http://localhost:5173`

## Azure Deployment

### Deploy Infrastructure

Using Azure CLI:
```bash
az login
az group create --name rg-hireflow-dev --location eastus
az deployment group create --resource-group rg-hireflow-dev --template-file infra/main.bicep --parameters infra/main.bicepparam
```

### Deploy Application
1. Get Static Web App deployment token from Azure Portal
2. Add it as `AZURE_STATIC_WEB_APPS_API_TOKEN` GitHub secret
3. Push to `main` branch - deployment triggers automatically

## Cost Estimation (Free Tier)

| Service | Monthly Cost |
|---------|-------------|
| Static Web Apps (Free) | $0 |
| Azure Functions (Consumption) | ~$0 |
| Cosmos DB (Free tier) | $0 |
| Application Insights | $0 |
| **Total** | **~$0/month** |

## API Endpoints

- Candidates: GET/POST/PUT/DELETE `/api/candidates`
- Interviews: GET/POST/PUT `/api/interviews`
- Slots: GET/POST/PUT/DELETE `/api/slots`
- Panelists: GET/POST/PUT/DELETE `/api/panelists`
- Analytics: GET `/api/analytics/*`
