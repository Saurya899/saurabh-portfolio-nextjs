import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import AdminClient from '@/components/AdminClient';
import { getSessionUser } from '@/lib/auth';
import { getAdminDashboardData } from '@/lib/portfolio';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin Dashboard',
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login');
  }

  const { profile, projects, skills, contacts, resumeFilename, adminEmail } =
    await getAdminDashboardData();

  return (
    <AdminClient
      initialProfile={profile}
      initialProjects={projects}
      initialSkills={skills}
      initialContacts={contacts}
      initialResumeFilename={resumeFilename}
      initialAdminEmail={adminEmail}
    />
  );
}
