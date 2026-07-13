import { NextResponse } from "next/server";
import { seedNeo4jDatabase, getNeo4jStatus } from "@/lib/neo4j-service";

// POST /api/neo4j/seed — Seed the Neo4j database with all Delhi data
export async function POST() {
  const result = await seedNeo4jDatabase();
  const status = await getNeo4jStatus();

  return NextResponse.json({
    ...result,
    status,
  });
}

// GET /api/neo4j/seed — Check seed status
export async function GET() {
  const status = await getNeo4jStatus();
  return NextResponse.json({ status });
}
