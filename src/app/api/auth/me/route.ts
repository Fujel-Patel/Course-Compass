import { NextResponse } from 'next/server';
import { getServerAdminSession } from '@/lib/auth';

export async function GET() {
  const session = await getServerAdminSession();
  if (!session) {
    return NextResponse.json({ isAdmin: false, email: null }, { status: 401 });
  }

  return NextResponse.json({ isAdmin: true, email: session.email });
}
