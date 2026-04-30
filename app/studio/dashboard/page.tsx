import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/auth';
import { getLinks, getProfile } from '@/lib/storage';
import { Dashboard } from './Dashboard';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const session = await getAdminSession();
  if (!session) redirect('/studio');

  const [profile, links] = await Promise.all([getProfile(), getLinks()]);

  return (
    <Dashboard
      initialProfile={profile}
      initialLinks={links}
      adminEmail={session.user?.email ?? ''}
    />
  );
}
