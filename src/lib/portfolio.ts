import { hashPassword } from './auth';
import { connectDB } from './mongodb';
import {
  AdminModel,
  ContactModel,
  IContact,
  IProfile,
  IProject,
  ISkillGroup,
  ProfileModel,
  ProjectModel,
  ResumeMetaModel,
  SkillGroupModel,
} from './schemas';

const DEFAULT_SKILLS = [
  {
    label: 'Backend',
    icon: 'fa-code',
    color: 'red',
    items: ['PHP', 'Laravel', 'Next.js', 'OOP', 'REST API', 'MVC'],
  },
  {
    label: 'Database',
    icon: 'fa-database',
    color: 'sky',
    items: ['MySQL', 'MongoDB', 'phpMyAdmin', 'Eloquent ORM', 'Database Design'],
  },
  {
    label: 'Frontend',
    icon: 'fa-laptop-code',
    color: 'emerald',
    items: ['HTML5', 'CSS3', 'Tailwind CSS', 'Bootstrap', 'JavaScript', 'React'],
  },
  {
    label: 'Tools & Platforms',
    icon: 'fa-toolbox',
    color: 'purple',
    items: ['Git', 'GitHub', 'VS Code', 'XAMPP', 'MS Office'],
  },
];

const DEFAULT_PROJECTS = [
  {
    title: 'RaeBioMed Global',
    category: 'Healthcare & Biomedical',
    description: [
      'Developed a corporate website for a healthcare/biomedical client using PHP & MySQL.',
      'Built an admin-managed dynamic content system so the client can update pages without touching code.',
      'Structured pages for company profile, products/services, and contact/inquiry handling.',
    ].join('\n'),
    image: '/images/raebicmed_global.jpg',
    liveUrl: 'https://www.raebiomedglobal.com/',
    githubUrl: '#',
    tags: ['PHP', 'MySQL', 'Admin CMS'],
  },
  {
    title: 'Mahila Pragati Prashikshan Sansthan',
    category: 'NGO & Social Impact',
    description: [
      'Built an informational website for an NGO to showcase its programs, activities, and impact.',
      'Implemented an editable content layer so program details and updates can be maintained easily.',
      'Focused on a simple, accessible layout suited to a non-technical audience.',
    ].join('\n'),
    image: '/images/mahila_pragati.jpg',
    liveUrl: 'https://pragatimps.org/',
    githubUrl: '#',
    tags: ['PHP', 'MySQL', 'Editable CMS'],
  },
  {
    title: 'Shopping Club Ecommerce Website',
    category: 'E-Commerce Platform',
    description: [
      'Built an e-commerce platform in PHP & MySQL with product listing, category, and cart functionality.',
      'Implemented order management — order placement, status tracking, and admin-side order handling.',
      'Designed product/order database schema connected via raw SQL & Eloquent ORM.',
    ].join('\n'),
    image: '/images/shopping_club.jpg',
    liveUrl: 'https://scib2b.com/',
    githubUrl: '#',
    tags: ['PHP', 'MySQL', 'Eloquent ORM'],
  },
  {
    title: 'Courier & Tracking Website',
    category: 'Logistics & Tracking',
    description: [
      'Built a courier/shipment tracking web application using PHP & MySQL.',
      'Implemented shipment status updates and a tracking lookup for customers by tracking ID.',
      'Designed backend to manage shipment records, sender/receiver details, and delivery status.',
    ].join('\n'),
    image: '/images/courier_website.jpg',
    liveUrl: 'https://shipperrj.scib2b.com/',
    githubUrl: '#',
    tags: ['PHP', 'MySQL', 'Tracking'],
  },
  {
    title: 'Prasthan Travel Website',
    category: 'Travel & Tourism',
    description: [
      'Developed a travel agency website with service listings (packages, destinations, offers).',
      'Built an inquiry-handling form so visitors can request quotes or book consultations.',
      'Implemented an admin panel to manage travel packages and customer inquiries.',
    ].join('\n'),
    image: '/images/prasthan_travel.jpg',
    liveUrl: 'https://prasthantravels.in/',
    githubUrl: '#',
    tags: ['PHP', 'MySQL', 'Admin Panel'],
  },
  {
    title: 'Digicoders Academy',
    category: 'EdTech & Academy',
    description: [
      'Built a training-institute website covering course listings, batch details, and admissions info.',
      'Implemented a dynamic content-management layer so course/batch content stays up to date.',
      'Developed backend modules in PHP & MySQL following MVC architecture.',
    ].join('\n'),
    image: '/images/digicoders_academy.jpg',
    liveUrl: 'https://digicodersacademy.com',
    githubUrl: '#',
    tags: ['PHP', 'MySQL', 'MVC'],
  },
  {
    title: 'Digicoders Gorakhpur',
    category: 'Branch Portal',
    description: [
      'Developed a regional branch website for the software training institute in Gorakhpur.',
      'Reused and adapted the core PHP/MySQL codebase for branch-specific courses & details.',
      'Implemented lead-capture forms for inquiries and course enrollments.',
    ].join('\n'),
    image: '/images/digicoders_gorakhpur.jpg',
    liveUrl: 'https://digicodersgorakhpur.com',
    githubUrl: '#',
    tags: ['PHP', 'MySQL', 'Lead Capture'],
  },
  {
    title: 'Digicoders Kanpur',
    category: 'Branch Portal',
    description: [
      'Developed a regional branch website for the software training institute in Kanpur.',
      'Adapted the shared PHP/MySQL platform for branch-specific content and local contact details.',
      'Implemented lead-capture forms for inquiries and course enrollments.',
    ].join('\n'),
    image: '/images/digicoders_kanpur.jpg',
    liveUrl: 'https://digicoderskanpur.com',
    githubUrl: '#',
    tags: ['PHP', 'MySQL', 'Portal'],
  },
  {
    title: 'Software Company In Lucknow',
    category: 'Corporate Development',
    description: [
      'Built a corporate website for a Lucknow-based software development company.',
      'Developed pages for services, portfolio/case studies, and client contact/inquiry handling.',
      'Implemented backend in PHP & MySQL with an admin-editable content structure.',
    ].join('\n'),
    image: '/images/software_company_lucknow.jpg',
    liveUrl: 'https://softwarecompanyinlucknow.com',
    githubUrl: '#',
    tags: ['PHP', 'MySQL', 'Corporate'],
  },
  {
    title: 'Best Summer Training In Lucknow',
    category: 'Training & Education',
    description: [
      'Built an informational website promoting summer training programs for students.',
      'Implemented course/program listings along with inquiry & registration forms.',
      'Developed responsive frontend with PHP/MySQL backend data handling.',
    ].join('\n'),
    image: '/images/summer_training.jpg',
    liveUrl: 'https://bestsummertraining.com',
    githubUrl: '#',
    tags: ['PHP', 'MySQL', 'Registration'],
  },
];

export async function ensureSeeded(): Promise<void> {
  await connectDB();

  if ((await AdminModel.countDocuments()) === 0) {
    await AdminModel.create({
      email: 'admin@devsaurabh.com',
      passwordHash: hashPassword('admin123'),
    });
  }

  if ((await ProfileModel.countDocuments()) === 0) {
    await ProfileModel.create({
      name: 'Saurabh Kumar',
      role: 'PHP & Laravel Full Stack Developer',
      tagline:
        'I build scalable web applications using PHP, Laravel, MySQL and modern web technologies. Passionate about clean code, performance and real-world solutions.',
      bio: "I'm Saurabh Kumar, a PHP & Laravel Full Stack Developer with 1.5+ years of hands-on experience building and maintaining real-world web applications. I enjoy solving problems, writing clean code and creating user-friendly web solutions.",
      email: 'saurabhkumarssp@gmail.com',
      phone: '+91-7705839870',
      location: 'Uttar Pradesh, India',
      github: 'https://github.com/Saurya899',
      linkedin: 'https://linkedin.com/in/saurabh-kumar-378810272',
      experienceYears: '1.5+',
      projectsCount: '10+',
    });
  }

  if ((await ResumeMetaModel.countDocuments()) === 0) {
    await ResumeMetaModel.create({
      filename: 'Saurabh_Kumar_Resume.pdf',
    });
  }

  if ((await ProjectModel.countDocuments()) === 0) {
    await ProjectModel.insertMany(DEFAULT_PROJECTS);
  }

  if ((await SkillGroupModel.countDocuments()) === 0) {
    await SkillGroupModel.insertMany(DEFAULT_SKILLS);
  }
}

export async function getPortfolioData(): Promise<{
  profile: IProfile;
  projects: IProject[];
  skills: ISkillGroup[];
  resumeFilename: string;
}> {
  await ensureSeeded();
  const [profileDoc, projectDocs, skillDocs, resumeDoc] = await Promise.all([
    ProfileModel.findOne().lean(),
    ProjectModel.find().sort({ createdAt: -1 }).lean(),
    SkillGroupModel.find().sort({ createdAt: 1 }).lean(),
    ResumeMetaModel.findOne().select('-data').lean(),
  ]);

  return {
    profile: JSON.parse(JSON.stringify(profileDoc)) as IProfile,
    projects: JSON.parse(JSON.stringify(projectDocs)) as IProject[],
    skills: JSON.parse(JSON.stringify(skillDocs)) as ISkillGroup[],
    resumeFilename: resumeDoc?.filename ?? 'Saurabh_Kumar_Resume.pdf',
  };
}

export async function getAdminDashboardData(): Promise<{
  profile: IProfile;
  projects: IProject[];
  skills: ISkillGroup[];
  contacts: IContact[];
  resumeFilename: string;
  adminEmail: string;
}> {
  await ensureSeeded();
  const [profileDoc, projectDocs, skillDocs, contactDocs, resumeDoc, adminDoc] =
    await Promise.all([
      ProfileModel.findOne().lean(),
      ProjectModel.find().sort({ createdAt: -1 }).lean(),
      SkillGroupModel.find().sort({ createdAt: 1 }).lean(),
      ContactModel.find().sort({ createdAt: -1 }).lean(),
      ResumeMetaModel.findOne().select('-data').lean(),
      AdminModel.findOne().lean(),
    ]);

  return {
    profile: JSON.parse(JSON.stringify(profileDoc)) as IProfile,
    projects: JSON.parse(JSON.stringify(projectDocs)) as IProject[],
    skills: JSON.parse(JSON.stringify(skillDocs)) as ISkillGroup[],
    contacts: JSON.parse(JSON.stringify(contactDocs)) as IContact[],
    resumeFilename: resumeDoc?.filename ?? 'Saurabh_Kumar_Resume.pdf',
    adminEmail: adminDoc?.email ?? 'admin@devsaurabh.com',
  };
}
