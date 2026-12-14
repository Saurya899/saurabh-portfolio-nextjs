import type { Metadata } from 'next';
import PortfolioClient from '@/components/PortfolioClient';
import { getPortfolioData } from '@/lib/portfolio';

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getPortfolioData();
  const title = `${profile.name} | ${profile.role} Portfolio`;
  const description = profile.tagline || profile.bio;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [profile.avatar || '/images/saurabh_hero.png'],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [profile.avatar || '/images/saurabh_hero.png'],
    },
  };
}

export default async function HomePage() {
  const { profile, projects, skills, resumeFilename } =
    await getPortfolioData();

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://devsaurabh.com';
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.name,
    jobTitle: profile.role,
    description: profile.bio,
    url: siteUrl,
    email: profile.email,
    telephone: profile.phone,
    image: `${siteUrl}${profile.avatar || '/images/saurabh_hero.png'}`,
    address: {
      '@type': 'PostalAddress',
      addressLocality: profile.location,
      addressCountry: 'IN',
    },
    sameAs: [profile.github, profile.linkedin].filter(Boolean),
    knowsAbout: skills.flatMap((s) => s.items),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PortfolioClient
        profile={profile}
        projects={projects}
        skills={skills}
        resumeFilename={resumeFilename}
      />
    </>
  );
}
