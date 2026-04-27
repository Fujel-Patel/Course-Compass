import { NextResponse } from 'next/server';
import { getCourses } from '@/lib/services/catalog';

export const runtime = 'nodejs';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const courses = await getCourses({
    search: searchParams.get('search') || undefined,
    universityCode: searchParams.get('universityCode') || undefined,
    courseLevel: searchParams.get('courseLevel') || undefined,
    minTuition: searchParams.get('minTuition') ? Number(searchParams.get('minTuition')) : undefined,
    maxTuition: searchParams.get('maxTuition') ? Number(searchParams.get('maxTuition')) : undefined,
    limit: searchParams.get('limit') ? Number(searchParams.get('limit')) : undefined,
  });

  return NextResponse.json({ courses });
}
