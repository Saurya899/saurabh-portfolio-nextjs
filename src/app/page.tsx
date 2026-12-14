import PortfolioClient from '@/components/PortfolioClient';
import { getPortfolioData } from '@/lib/portfolio';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const { profile, projects, skills, resumeFilename } =
    await getPortfolioData();
  return (
    <PortfolioClient
      profile={profile}
      projects={projects}
      skills={skills}
      resumeFilename={resumeFilename}
    />
  );
}
