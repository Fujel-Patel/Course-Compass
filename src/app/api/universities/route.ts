import { NextResponse } from 'next/server';
import { getUniversities } from '@/lib/services/catalog';

export const runtime = 'nodejs';

export async function GET() {
  const universities = await getUniversities();
  return NextResponse.json({ universities });
}
