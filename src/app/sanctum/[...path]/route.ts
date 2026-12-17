import { connection } from "next/server";
import type { NextRequest } from "next/server";
import { proxyToBackend } from "@/lib/api/dev-backend-proxy";

async function handle(request: NextRequest, path: string[]) {
  await connection();
  const suffix = path.map(encodeURIComponent).join("/");
  return proxyToBackend(request, `/sanctum/${suffix}`);
}

type Context = { params: Promise<{ path: string[] }> };

export async function GET(request: NextRequest, context: Context) {
  const { path } = await context.params;
  return handle(request, path);
}

export async function POST(request: NextRequest, context: Context) {
  const { path } = await context.params;
  return handle(request, path);
}

export async function PUT(request: NextRequest, context: Context) {
  const { path } = await context.params;
  return handle(request, path);
}

export async function PATCH(request: NextRequest, context: Context) {
  const { path } = await context.params;
  return handle(request, path);
}

export async function DELETE(request: NextRequest, context: Context) {
  const { path } = await context.params;
  return handle(request, path);
}
