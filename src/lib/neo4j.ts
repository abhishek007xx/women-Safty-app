import neo4j, { type Driver, type Session } from "neo4j-driver";

/**
 * Neo4j AuraDB Connection Module
 *
 * Reads credentials from environment variables:
 * - NEO4J_URI: e.g. neo4j+s://xxxxxxxx.databases.neo4j.io
 * - NEO4J_USERNAME: usually "neo4j"
 * - NEO4J_PASSWORD: your AuraDB password
 *
 * If credentials are not set, the app falls back to hardcoded data.
 */

let driver: Driver | null = null;

export function getNeo4jDriver(): Driver | null {
  if (driver) return driver;

  const uri = process.env.NEO4J_URI;
  const username = process.env.NEO4J_USERNAME;
  const password = process.env.NEO4J_PASSWORD;

  if (!uri || !username || !password) {
    return null; // Credentials not configured — use fallback
  }

  try {
    driver = neo4j.driver(uri, neo4j.auth.basic(username, password));
    return driver;
  } catch (error) {
    console.error("[Neo4j] Failed to create driver:", error);
    return null;
  }
}

export function isNeo4jConfigured(): boolean {
  return !!getNeo4jDriver();
}

export async function testNeo4jConnection(): Promise<boolean> {
  const d = getNeo4jDriver();
  if (!d) return false;

  const session = d.session();
  try {
    await session.run("RETURN 1");
    return true;
  } catch (error) {
    console.error("[Neo4j] Connection test failed:", error);
    return false;
  } finally {
    await session.close();
  }
}

export async function closeNeo4jDriver(): Promise<void> {
  if (driver) {
    await driver.close();
    driver = null;
  }
}

// Helper to run a query and get records
export async function runQuery<T = Record<string, unknown>>(
  query: string,
  params: Record<string, unknown> = {}
): Promise<T[]> {
  const d = getNeo4jDriver();
  if (!d) return [];

  const session = d.session();
  try {
    const result = await session.run(query, params);
    return result.records.map((record) => {
      const obj: Record<string, unknown> = {};
      record.keys.forEach((key) => {
        obj[key] = record.get(key);
      });
      return obj as T;
    });
  } catch (error) {
    console.error("[Neo4j] Query error:", error);
    return [];
  } finally {
    await session.close();
  }
}
