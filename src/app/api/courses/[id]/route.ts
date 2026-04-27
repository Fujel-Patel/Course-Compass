import { NextResponse } from 'next/server';
import { getCourseById } from '@/lib/services/catalog';

export const runtime = 'nodejs';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const course = await getCourseById(id);

  if (!course) {
    return NextResponse.json({ message: 'Course not found.' }, { status: 404 });
  }

  return NextResponse.json({ course });
}
