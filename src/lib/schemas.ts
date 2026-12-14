import mongoose, { Model, Schema } from 'mongoose';

export interface IAdmin {
  _id: string;
  email: string;
  passwordHash: string;
}

export interface IProfile {
  _id: string;
  name: string;
  role: string;
  tagline: string;
  bio: string;
  email: string;
  phone: string;
  location: string;
  github: string;
  linkedin: string;
  experienceYears: string;
  projectsCount: string;
  avatar?: string;
}

export interface IProject {
  _id: string;
  title: string;
  category: string;
  description: string;
  image: string;
  liveUrl: string;
  githubUrl: string;
  tags: string[];
}

export interface IContact {
  _id: string;
  name: string;
  phone?: string;
  email: string;
  subject: string;
  message: string;
  read: boolean;
  createdAt?: string;
}

export interface IResumeMeta {
  _id: string;
  filename: string;
  contentType?: string;
  data?: Buffer;
}

export interface IMedia {
  _id: string;
  filename: string;
  contentType: string;
  data: Buffer;
}

export interface ISkillGroup {
  _id: string;
  label: string;
  icon: string;
  color: string;
  items: string[];
}

const AdminSchema = new Schema(
  {
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true },
);

const ProfileSchema = new Schema(
  {
    name: { type: String, required: true },
    role: { type: String, required: true },
    tagline: { type: String, default: '' },
    bio: { type: String, default: '' },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    location: { type: String, default: '' },
    github: { type: String, default: '' },
    linkedin: { type: String, default: '' },
    experienceYears: { type: String, default: '1.5+' },
    projectsCount: { type: String, default: '10+' },
    avatar: { type: String, default: '/images/saurabh_hero.png' },
  },
  { timestamps: true },
);

const ProjectSchema = new Schema(
  {
    title: { type: String, required: true },
    category: { type: String, default: 'Web App' },
    description: { type: String, default: '' },
    image: { type: String, default: '/images/digicoders_academy.jpg' },
    liveUrl: { type: String, default: '#' },
    githubUrl: { type: String, default: '#' },
    tags: { type: [String], default: [] },
  },
  { timestamps: true },
);

const ContactSchema = new Schema(
  {
    name: { type: String, required: true },
    phone: { type: String, default: '' },
    email: { type: String, default: '' },
    subject: { type: String, default: 'Portfolio Inquiry' },
    message: { type: String, default: '' },
    read: { type: Boolean, default: false },
  },
  { timestamps: true },
);

const ResumeMetaSchema = new Schema(
  {
    filename: { type: String, default: 'Saurabh_Kumar_Resume.pdf' },
    contentType: { type: String, default: 'application/pdf' },
    data: { type: Buffer },
  },
  { timestamps: true },
);

const MediaSchema = new Schema(
  {
    filename: { type: String, required: true },
    contentType: { type: String, required: true },
    data: { type: Buffer, required: true },
  },
  { timestamps: true },
);

const SkillGroupSchema = new Schema(
  {
    label: { type: String, required: true },
    icon: { type: String, default: 'fa-code' },
    color: { type: String, default: 'blue' },
    items: { type: [String], default: [] },
  },
  { timestamps: true },
);

export const AdminModel: Model<IAdmin> =
  mongoose.models.Admin || mongoose.model<IAdmin>('Admin', AdminSchema);

export const ProfileModel: Model<IProfile> =
  mongoose.models.Profile || mongoose.model<IProfile>('Profile', ProfileSchema);

export const ProjectModel: Model<IProject> =
  mongoose.models.Project || mongoose.model<IProject>('Project', ProjectSchema);

export const ContactModel: Model<IContact> =
  mongoose.models.Contact || mongoose.model<IContact>('Contact', ContactSchema);

export const ResumeMetaModel: Model<IResumeMeta> =
  mongoose.models.ResumeMeta ||
  mongoose.model<IResumeMeta>('ResumeMeta', ResumeMetaSchema);

export const MediaModel: Model<IMedia> =
  mongoose.models.Media || mongoose.model<IMedia>('Media', MediaSchema);

export const SkillGroupModel: Model<ISkillGroup> =
  mongoose.models.SkillGroup ||
  mongoose.model<ISkillGroup>('SkillGroup', SkillGroupSchema);
