import type { Metadata } from 'next';
import PortfolioClient from '@/components/PortfolioClient';
import { getPortfolioData } from '@/lib/portfolio';

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const { profile, skills } = await getPortfolioData();
  const title = `${profile.name} | PHP & Laravel Full Stack Developer`;
  const description =
    profile.tagline ||
    'Hire Saurabh Kumar — Experienced PHP & Laravel Full Stack Developer in Lucknow, India specializing in Laravel, PHP, MySQL, REST APIs & Next.js.';

  return {
    title,
    description,
    keywords: [
      'PHP Developer',
      'Laravel Developer',
      'PHP & Laravel Full Stack Developer',
      `${profile.name}`,
      'Full Stack PHP Developer India',
      'Laravel Developer Lucknow',
      'REST API Developer',
      ...skills.flatMap((s) => s.items),
    ],
    alternates: {
      canonical: '/',
    },
    openGraph: {
      type: 'profile',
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
  const personImage = `${siteUrl}${profile.avatar || '/images/saurabh_hero.png'}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfilePage',
        '@id': `${siteUrl}/#profilepage`,
        url: siteUrl,
        name: `${profile.name} | PHP & Laravel Full Stack Developer`,
        mainEntity: { '@id': `${siteUrl}/#person` },
      },
      {
        '@type': 'Person',
        '@id': `${siteUrl}/#person`,
        name: profile.name,
        jobTitle: profile.role || 'PHP & Laravel Full Stack Developer',
        description: profile.bio,
        url: siteUrl,
        email: profile.email,
        telephone: profile.phone,
        image: personImage,
        alumniOf: {
          '@type': 'CollegeOrUniversity',
          name: 'Government Polytechnic, Jaunpur',
        },
        worksFor: {
          '@type': 'Organization',
          name: 'DigiCoders Pvt. Ltd.',
        },
        hasOccupation: {
          '@type': 'Occupation',
          name: 'PHP & Laravel Full Stack Developer',
          skills: 'PHP, Laravel, MySQL, REST API, MVC, Next.js, MongoDB',
        },
        address: {
          '@type': 'PostalAddress',
          addressLocality: profile.location || 'Lucknow, Uttar Pradesh',
          addressCountry: 'IN',
        },
        sameAs: [profile.github, profile.linkedin].filter(Boolean),
        knowsAbout: skills.flatMap((s) => s.items),
      },
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        url: siteUrl,
        name: `${profile.name} Portfolio`,
        description: profile.tagline,
        publisher: { '@id': `${siteUrl}/#person` },
      },
      {
        '@type': 'ItemList',
        name: 'PHP & Laravel Featured Projects',
        itemListElement: projects.map((p, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          item: {
            '@type': 'CreativeWork',
            name: p.title,
            description: p.description.replace(/\n/g, ' '),
            url: p.liveUrl !== '#' ? p.liveUrl : siteUrl,
            image: `${siteUrl}${p.image}`,
            author: { '@id': `${siteUrl}/#person` },
          },
        })),
      },
    ],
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
