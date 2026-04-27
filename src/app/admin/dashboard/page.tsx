import { redirect } from 'next/navigation';
import { getServerAdminSession } from '@/lib/auth';
import AdminDashboardClient from '@/app/admin/dashboard/dashboard-client';

export default async function AdminDashboardPage() {
  const session = await getServerAdminSession();

  if (!session) {
    redirect('/admin/login');
  }

  return <AdminDashboardClient />;
}
