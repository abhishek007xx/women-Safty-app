import { NextResponse } from "next/server";
import { getNeo4jStatus } from "@/lib/neo4j-service";

// GET /api/neo4j/status — Check Neo4j connection and data counts
export async function GET() {
  const status = await getNeo4jStatus();
  return NextResponse.json(status);
}
