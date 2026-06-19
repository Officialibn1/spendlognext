import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({ message: 'Not implemented in V1 — data is stored locally via Dexie.js' });
}

export async function POST() {
  return NextResponse.json({ message: 'Not implemented in V1 — data is stored locally via Dexie.js' });
}
