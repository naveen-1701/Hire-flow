// Cosmos DB Service - Database connection and operations
import { CosmosClient, Database, Container, SqlQuerySpec } from '@azure/cosmos';

// Environment variables
const endpoint = process.env.COSMOS_DB_ENDPOINT || '';
const key = process.env.COSMOS_DB_KEY || '';
const databaseId = process.env.COSMOS_DB_DATABASE || 'hireflow';

// Container names
export const CONTAINERS = {
  CANDIDATES: 'candidates',
  INTERVIEWS: 'interviews',
  SLOTS: 'slots',
  PANELISTS: 'panelists',
} as const;

// Singleton client instance
let cosmosClient: CosmosClient | null = null;
let database: Database | null = null;

/**
 * Initialize Cosmos DB client
 */
export function getCosmosClient(): CosmosClient {
  if (!cosmosClient) {
    if (!endpoint || !key) {
      throw new Error('Cosmos DB endpoint and key must be configured');
    }
    cosmosClient = new CosmosClient({ endpoint, key });
  }
  return cosmosClient;
}

/**
 * Get database instance
 */
export async function getDatabase(): Promise<Database> {
  if (!database) {
    const client = getCosmosClient();
    const { database: db } = await client.databases.createIfNotExists({ id: databaseId });
    database = db;
  }
  return database;
}

/**
 * Get container instance
 */
export async function getContainer(containerId: string): Promise<Container> {
  const db = await getDatabase();
  const { container } = await db.containers.createIfNotExists({
    id: containerId,
    partitionKey: { paths: ['/id'] },
  });
  return container;
}

/**
 * Generic CRUD operations for Cosmos DB
 */
export class CosmosRepository<T extends { id: string }> {
  private containerId: string;

  constructor(containerId: string) {
    this.containerId = containerId;
  }

  /**
   * Get container instance
   */
  private async container(): Promise<Container> {
    return getContainer(this.containerId);
  }

  /**
   * Create a new item
   */
  async create(item: T): Promise<T> {
    const container = await this.container();
    const { resource } = await container.items.create(item);
    return resource as T;
  }

  /**
   * Read an item by ID
   */
  async read(id: string): Promise<T | null> {
    try {
      const container = await this.container();
      const { resource } = await container.item(id, id).read<T>();
      return resource || null;
    } catch (error: any) {
      if (error.code === 404) {
        return null;
      }
      throw error;
    }
  }

  /**
   * Update an item
   */
  async update(id: string, item: Partial<T>): Promise<T> {
    const container = await this.container();
    const existing = await this.read(id);
    if (!existing) {
      throw new Error(`Item with id ${id} not found`);
    }
    const updated = { ...existing, ...item, id };
    const { resource } = await container.item(id, id).replace(updated);
    return resource as T;
  }

  /**
   * Delete an item
   */
  async delete(id: string): Promise<void> {
    const container = await this.container();
    await container.item(id, id).delete();
  }

  /**
   * Get all items
   */
  async getAll(): Promise<T[]> {
    const container = await this.container();
    const querySpec: SqlQuerySpec = {
      query: 'SELECT * FROM c',
    };
    const { resources } = await container.items.query<T>(querySpec).fetchAll();
    return resources;
  }

  /**
   * Query items with a custom query
   */
  async query(querySpec: SqlQuerySpec): Promise<T[]> {
    const container = await this.container();
    const { resources } = await container.items.query<T>(querySpec).fetchAll();
    return resources;
  }

  /**
   * Query items by a field value
   */
  async queryByField(field: string, value: string | number | boolean): Promise<T[]> {
    const querySpec: SqlQuerySpec = {
      query: `SELECT * FROM c WHERE c.${field} = @value`,
      parameters: [{ name: '@value', value }],
    };
    return this.query(querySpec);
  }

  /**
   * Count items
   */
  async count(whereClause?: string): Promise<number> {
    const container = await this.container();
    const query = whereClause
      ? `SELECT VALUE COUNT(1) FROM c WHERE ${whereClause}`
      : 'SELECT VALUE COUNT(1) FROM c';
    const { resources } = await container.items.query<number>({ query }).fetchAll();
    return resources[0] || 0;
  }

  /**
   * Upsert an item
   */
  async upsert(item: T): Promise<T> {
    const container = await this.container();
    const { resource } = await container.items.upsert(item);
    return resource as unknown as T;
  }

  /**
   * Bulk create items
   */
  async bulkCreate(items: T[]): Promise<T[]> {
    const results: T[] = [];
    for (const item of items) {
      const created = await this.create(item);
      results.push(created);
    }
    return results;
  }
}

/**
 * Initialize database and containers
 */
export async function initializeDatabase(): Promise<void> {
  const db = await getDatabase();
  
  // Create containers if they don't exist
  for (const containerId of Object.values(CONTAINERS)) {
    await db.containers.createIfNotExists({
      id: containerId,
      partitionKey: { paths: ['/id'] },
    });
  }
  
  console.log('Database initialized successfully');
}
