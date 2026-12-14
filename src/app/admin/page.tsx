import { redirect } from 'next/navigation';
import AdminClient from '@/components/AdminClient';
import { getSessionUser } from '@/lib/auth';
import { getAdminDashboardData } from '@/lib/portfolio';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login');
  }

  const { profile, projects, contacts, resumeFilename, adminEmail } =
    await getAdminDashboardData();

  return (
    <AdminClient
      initialProfile={profile}
      initialProjects={projects}
      initialContacts={contacts}
      initialResumeFilename={resumeFilename}
      initialAdminEmail={adminEmail}
    />
  );
}
