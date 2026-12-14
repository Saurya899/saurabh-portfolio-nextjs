'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Swal from 'sweetalert2';
import type {
  IContact,
  IProfile,
  IProject,
  ISkillGroup,
} from '@/lib/schemas';

type TabKey =
  | 'overview'
  | 'projects'
  | 'skills'
  | 'contacts'
  | 'resume'
  | 'profile'
  | 'security';

interface AdminClientProps {
  initialProfile: IProfile;
  initialProjects: IProject[];
  initialSkills: ISkillGroup[];
  initialContacts: IContact[];
  initialResumeFilename: string;
  initialAdminEmail: string;
}

const ADMIN_SKILL_COLORS: Record<
  string,
  { badge: string; pill: string; iconBg: string }
> = {
  red: {
    badge: 'bg-red-50 text-red-600',
    pill: 'bg-red-50 text-red-600 border-red-100',
    iconBg: 'bg-emerald-100 text-emerald-600',
  },
  sky: {
    badge: 'bg-sky-50 text-sky-600',
    pill: 'bg-sky-50 text-sky-600 border-sky-100',
    iconBg: 'bg-sky-100 text-sky-600',
  },
  emerald: {
    badge: 'bg-emerald-50 text-emerald-600',
    pill: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    iconBg: 'bg-emerald-100 text-emerald-600',
  },
  purple: {
    badge: 'bg-purple-50 text-purple-600',
    pill: 'bg-purple-50 text-purple-600 border-purple-100',
    iconBg: 'bg-purple-100 text-purple-600',
  },
  amber: {
    badge: 'bg-amber-50 text-amber-600',
    pill: 'bg-amber-50 text-amber-600 border-amber-100',
    iconBg: 'bg-amber-100 text-amber-600',
  },
  blue: {
    badge: 'bg-blue-50 text-blue-600',
    pill: 'bg-blue-50 text-blue-600 border-blue-100',
    iconBg: 'bg-blue-100 text-blue-600',
  },
};

export default function AdminClient({
  initialProfile,
  initialProjects,
  initialSkills,
  initialContacts,
  initialResumeFilename,
  initialAdminEmail,
}: AdminClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Top-right floating toast state
  const [toast, setToast] = useState<{
    type: 'success' | 'error';
    title: string;
    text: string;
  } | null>(null);

  // Add & Edit Project modal state
  const [addProjectModalOpen, setAddProjectModalOpen] = useState(false);
  const [messageFilter, setMessageFilter] = useState<'all' | 'unread' | 'read'>(
    'all',
  );
  const [editingProject, setEditingProject] = useState<IProject | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editTags, setEditTags] = useState('');
  const [editLiveUrl, setEditLiveUrl] = useState('');
  const [editGithubUrl, setEditGithubUrl] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editImageFile, setEditImageFile] = useState<File | null>(null);

  // View Message modal state
  const [viewingContact, setViewingContact] = useState<IContact | null>(null);

  const [profile, setProfile] = useState<IProfile>(initialProfile);
  const [projects, setProjects] = useState<IProject[]>(initialProjects);
  const [skills, setSkills] = useState<ISkillGroup[]>(initialSkills);
  const [contacts, setContacts] = useState<IContact[]>(initialContacts);

  // Skill modals & form state
  const [addSkillModalOpen, setAddSkillModalOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<ISkillGroup | null>(null);
  const [skillLabel, setSkillLabel] = useState('');
  const [skillIcon, setSkillIcon] = useState('fa-code');
  const [skillColor, setSkillColor] = useState('blue');
  const [skillItems, setSkillItems] = useState('');
  const [resumeFilename, setResumeFilename] = useState(initialResumeFilename);
  const [adminEmail, setAdminEmail] = useState(initialAdminEmail);

  // Add Project form state
  const [projTitle, setProjTitle] = useState('');
  const [projCategory, setProjCategory] = useState('');
  const [projTags, setProjTags] = useState('');
  const [projLiveUrl, setProjLiveUrl] = useState('');
  const [projGithubUrl, setProjGithubUrl] = useState('');
  const [projDescription, setProjDescription] = useState('');
  const [projImageFile, setProjImageFile] = useState<File | null>(null);

  // Resume & Profile image state
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string>(
    initialProfile.avatar || '/images/saurabh_hero.png',
  );

  // Separate Email & Password form states
  const [emailCurrentPassword, setEmailCurrentPassword] = useState('');
  const [newEmail, setNewEmail] = useState(initialAdminEmail);

  const [passCurrentPassword, setPassCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () =>
      document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      showToast('error', 'Fullscreen Error', 'Browser blocked fullscreen mode.');
    }
  };

  const unreadCount = contacts.filter((c) => !c.read).length;

  const showToast = (
    type: 'success' | 'error',
    title: string,
    text: string,
  ) => {
    setToast({ type, title, text });
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 4000);
  };

  const handleLogout = async () => {
    const result = await Swal.fire({
      title: 'Sign Out?',
      text: 'Are you sure you want to logout from the admin panel?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#2563eb',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Yes, Logout',
      cancelButtonText: 'Stay Logged In',
    });
    if (!result.isConfirmed) return;

    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('name', profile.name);
      fd.append('role', profile.role);
      fd.append('tagline', profile.tagline);
      fd.append('bio', profile.bio);
      fd.append('email', profile.email);
      fd.append('phone', profile.phone);
      fd.append('location', profile.location);
      fd.append('github', profile.github);
      fd.append('linkedin', profile.linkedin);
      fd.append('experienceYears', profile.experienceYears);
      fd.append('projectsCount', profile.projectsCount);
      if (avatarFile) fd.append('avatar', avatarFile);

      const res = await fetch('/api/admin/profile', {
        method: 'POST',
        body: fd,
      });
      const data = (await res.json()) as { profile?: IProfile; error?: string };
      if (!res.ok) throw new Error(data.error);
      if (data.profile) {
        setProfile(data.profile);
        setAvatarPreview(data.profile.avatar || '/images/saurabh_hero.png');
      }
      setAvatarFile(null);
      showToast('success', 'Settings Saved', 'Profile & website settings updated.');
      router.refresh();
    } catch {
      showToast('error', 'Update Failed', 'Could not update profile settings.');
    } finally {
      setBusy(false);
    }
  };

  const handleResumeUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('filename', resumeFilename);
      if (resumeFile) fd.append('file', resumeFile);
      const res = await fetch('/api/admin/resume', {
        method: 'POST',
        body: fd,
      });
      const data = (await res.json()) as { filename?: string; error?: string };
      if (!res.ok) throw new Error(data.error);
      if (data.filename) setResumeFilename(data.filename);
      setResumeFile(null);
      showToast('success', 'Resume Updated', 'Your resume file is now live.');
      router.refresh();
    } catch {
      showToast('error', 'Upload Failed', 'Could not update resume.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('title', projTitle);
      fd.append('category', projCategory);
      fd.append('tags', projTags);
      fd.append('liveUrl', projLiveUrl);
      fd.append('githubUrl', projGithubUrl);
      fd.append('description', projDescription);
      if (projImageFile) fd.append('image', projImageFile);

      const res = await fetch('/api/admin/projects', {
        method: 'POST',
        body: fd,
      });
      const data = (await res.json()) as { project?: IProject; error?: string };
      if (!res.ok || !data.project) throw new Error(data.error);

      setProjects((prev) => [data.project!, ...prev]);
      setProjTitle('');
      setProjCategory('');
      setProjTags('');
      setProjLiveUrl('');
      setProjGithubUrl('');
      setProjDescription('');
      setProjImageFile(null);
      setAddProjectModalOpen(false);
      showToast('success', 'Project Added', `"${data.project.title}" is now live.`);
      router.refresh();
    } catch {
      showToast('error', 'Add Failed', 'Could not add project.');
    } finally {
      setBusy(false);
    }
  };

  const openEditProject = (p: IProject) => {
    setEditingProject(p);
    setEditTitle(p.title);
    setEditCategory(p.category);
    setEditTags((p.tags ?? []).join(', '));
    setEditLiveUrl(p.liveUrl);
    setEditGithubUrl(p.githubUrl);
    setEditDescription(p.description);
    setEditImageFile(null);
  };

  const handleEditProjectSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('title', editTitle);
      fd.append('category', editCategory);
      fd.append('tags', editTags);
      fd.append('liveUrl', editLiveUrl);
      fd.append('githubUrl', editGithubUrl);
      fd.append('description', editDescription);
      if (editImageFile) fd.append('image', editImageFile);

      const res = await fetch(`/api/admin/projects/${editingProject._id}`, {
        method: 'PUT',
        body: fd,
      });
      const data = (await res.json()) as { project?: IProject; error?: string };
      if (!res.ok || !data.project) throw new Error(data.error);

      setProjects((prev) =>
        prev.map((item) =>
          item._id === editingProject._id ? data.project! : item,
        ),
      );
      setEditingProject(null);
      showToast('success', 'Project Updated', `"${data.project.title}" saved.`);
      router.refresh();
    } catch {
      showToast('error', 'Update Failed', 'Could not update project.');
    } finally {
      setBusy(false);
    }
  };

  const confirmDeleteProject = async (p: IProject) => {
    const result = await Swal.fire({
      title: 'Delete Project?',
      text: `Are you sure you want to permanently delete "${p.title}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#e11d48',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Yes, Delete it',
      cancelButtonText: 'Cancel',
    });
    if (!result.isConfirmed) return;

    setBusy(true);
    try {
      const res = await fetch(`/api/admin/projects/${p._id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error();
      setProjects((prev) => prev.filter((item) => item._id !== p._id));
      showToast('success', 'Project Deleted', `"${p.title}" has been removed.`);
      router.refresh();
    } catch {
      showToast('error', 'Delete Failed', 'Could not delete project.');
    } finally {
      setBusy(false);
    }
  };

  const confirmDeleteContact = async (c: IContact) => {
    const result = await Swal.fire({
      title: 'Delete Message?',
      text: `Are you sure you want to delete message from "${c.name}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#e11d48',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Yes, Delete it',
      cancelButtonText: 'Cancel',
    });
    if (!result.isConfirmed) return;

    setBusy(true);
    try {
      const res = await fetch(`/api/admin/contacts/${c._id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error();
      setContacts((prev) => prev.filter((item) => item._id !== c._id));
      if (viewingContact?._id === c._id) {
        setViewingContact(null);
      }
      showToast(
        'success',
        'Message Deleted',
        `Message from "${c.name}" deleted.`,
      );
      router.refresh();
    } catch {
      showToast('error', 'Delete Failed', 'Could not delete message.');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleContactRead = async (c: IContact) => {
    const nextRead = !c.read;
    const res = await fetch(`/api/admin/contacts/${c._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ read: nextRead }),
    });
    if (res.ok) {
      setContacts((prev) =>
        prev.map((item) =>
          item._id === c._id ? { ...item, read: nextRead } : item,
        ),
      );
      if (viewingContact?._id === c._id) {
        setViewingContact({ ...viewingContact, read: nextRead });
      }
      showToast(
        'success',
        nextRead ? 'Marked as Read' : 'Marked as Unread',
        `Updated message from ${c.name}.`,
      );
      router.refresh();
    }
  };

  const handleUpdateEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch('/api/admin/credentials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: emailCurrentPassword,
          newEmail,
        }),
      });
      const data = (await res.json()) as { email?: string; error?: string };
      if (!res.ok) {
        showToast(
          'error',
          'Email Update Error',
          data.error || 'Failed to update login email.',
        );
        return;
      }
      if (data.email) setAdminEmail(data.email);
      setEmailCurrentPassword('');
      showToast(
        'success',
        'Email Updated',
        `Login email changed to ${data.email ?? newEmail}.`,
      );
    } catch {
      showToast('error', 'Email Update Error', 'Failed to update email.');
    } finally {
      setBusy(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmNewPassword) {
      showToast(
        'error',
        'Password Mismatch',
        'New password and confirm password do not match.',
      );
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/admin/credentials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: passCurrentPassword,
          newPassword,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        showToast(
          'error',
          'Password Error',
          data.error || 'Failed to update password.',
        );
        return;
      }
      setPassCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      showToast(
        'success',
        'Password Updated',
        'Your admin password has been changed.',
      );
    } catch {
      showToast('error', 'Password Error', 'Failed to update password.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch('/api/admin/skills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          label: skillLabel,
          icon: skillIcon,
          color: skillColor,
          items: skillItems,
        }),
      });
      const data = (await res.json()) as {
        skill?: ISkillGroup;
        error?: string;
      };
      if (!res.ok || !data.skill) throw new Error(data.error);
      setSkills((prev) => [...prev, data.skill!]);
      setSkillLabel('');
      setSkillIcon('fa-code');
      setSkillColor('blue');
      setSkillItems('');
      setAddSkillModalOpen(false);
      showToast('success', 'Skill Added', `"${data.skill.label}" added.`);
      router.refresh();
    } catch {
      showToast('error', 'Add Failed', 'Could not add skill category.');
    } finally {
      setBusy(false);
    }
  };

  const openEditSkill = (s: ISkillGroup) => {
    setEditingSkill(s);
    setSkillLabel(s.label);
    setSkillIcon(s.icon || 'fa-code');
    setSkillColor(s.color || 'blue');
    setSkillItems((s.items ?? []).join(', '));
  };

  const handleEditSkillSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSkill) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/skills/${editingSkill._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          label: skillLabel,
          icon: skillIcon,
          color: skillColor,
          items: skillItems,
        }),
      });
      const data = (await res.json()) as {
        skill?: ISkillGroup;
        error?: string;
      };
      if (!res.ok || !data.skill) throw new Error(data.error);
      setSkills((prev) =>
        prev.map((item) =>
          item._id === editingSkill._id ? data.skill! : item,
        ),
      );
      setEditingSkill(null);
      showToast('success', 'Skill Updated', `"${data.skill.label}" updated.`);
      router.refresh();
    } catch {
      showToast('error', 'Update Failed', 'Could not update skill category.');
    } finally {
      setBusy(false);
    }
  };

  const confirmDeleteSkill = async (s: ISkillGroup) => {
    const result = await Swal.fire({
      title: 'Delete Skill Category?',
      text: `Are you sure you want to delete "${s.label}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#e11d48',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Yes, Delete it',
      cancelButtonText: 'Cancel',
    });
    if (!result.isConfirmed) return;

    setBusy(true);
    try {
      const res = await fetch(`/api/admin/skills/${s._id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error();
      setSkills((prev) => prev.filter((item) => item._id !== s._id));
      showToast('success', 'Skill Deleted', `"${s.label}" removed.`);
      router.refresh();
    } catch {
      showToast('error', 'Delete Failed', 'Could not delete skill category.');
    } finally {
      setBusy(false);
    }
  };

  const filteredProjects = projects.filter(
    (p) =>
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const filteredContacts = contacts.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.subject.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const navItems: {
    id: TabKey;
    icon: string;
    label: string;
    badge?: number;
  }[] = [
    { id: 'overview', icon: 'fa-house', label: 'Dashboard' },
    { id: 'projects', icon: 'fa-folder-open', label: 'Manage Projects' },
    { id: 'skills', icon: 'fa-layer-group', label: 'Manage Skills' },
    {
      id: 'contacts',
      icon: 'fa-envelope',
      label: 'Messages',
      badge: unreadCount,
    },
    { id: 'resume', icon: 'fa-cloud-arrow-up', label: 'Upload Resume' },
    { id: 'profile', icon: 'fa-gear', label: 'Website Settings' },
    { id: 'security', icon: 'fa-lock', label: 'Change Password' },
  ];

  return (
    <div
      className="min-h-screen text-slate-800 flex flex-col lg:flex-row relative overflow-x-clip"
      style={{
        background:
          'radial-gradient(circle at 10% 10%, #e0ecff 0%, #f4f7fe 45%, #e8f0fe 100%)',
      }}
    >
      {/* Decorative Background Blobs */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-blue-400/20 blur-3xl"></div>
        <div className="absolute top-1/3 -right-32 w-[28rem] h-[28rem] rounded-full bg-indigo-400/15 blur-3xl"></div>
        <div className="absolute -bottom-32 left-1/4 w-96 h-96 rounded-full bg-cyan-400/15 blur-3xl"></div>
      </div>

      {/* TOP-RIGHT ATTRACTIVE RESPONSIVE TOAST NOTIFICATION */}
      {toast && (
        <div className="fixed top-4 right-4 z-[60] max-w-sm w-[calc(100%-2rem)] sm:w-96 animate-[fadeIn_0.2s_ease-out]">
          <div
            className={`rounded-2xl p-4 shadow-2xl border backdrop-blur-xl flex items-start gap-3.5 ${
              toast.type === 'success'
                ? 'bg-slate-900/95 border-emerald-500/40 text-white'
                : 'bg-slate-900/95 border-rose-500/40 text-white'
            }`}
          >
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                toast.type === 'success'
                  ? 'bg-emerald-500/20 text-emerald-400'
                  : 'bg-rose-500/20 text-rose-400'
              }`}
            >
              <i
                className={`fa-solid ${
                  toast.type === 'success'
                    ? 'fa-circle-check text-lg'
                    : 'fa-circle-exclamation text-lg'
                }`}
              ></i>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-white leading-tight">
                {toast.title}
              </p>
              <p className="text-xs text-slate-300 mt-0.5 break-words">
                {toast.text}
              </p>
            </div>
            <button
              onClick={() => setToast(null)}
              className="text-slate-400 hover:text-white p-1 cursor-pointer"
              aria-label="Close Toast"
            >
              <i className="fa-solid fa-xmark text-sm"></i>
            </button>
          </div>
        </div>
      )}

      {/* ADD / EDIT SKILL CATEGORY MODAL */}
      {(addSkillModalOpen || editingSkill) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 max-w-lg w-full p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  {editingSkill ? 'Edit Skill Category' : 'Add Skill Category'}
                </h3>
                <p className="text-xs text-slate-500">
                  Configure category name, icon, badge color &amp; skill items.
                </p>
              </div>
              <button
                onClick={() => {
                  setAddSkillModalOpen(false);
                  setEditingSkill(null);
                }}
                className="p-2 rounded-xl bg-slate-100 text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <form
              onSubmit={editingSkill ? handleEditSkillSave : handleAddSkill}
              className="space-y-4"
            >
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                  Category Label
                </label>
                <input
                  value={skillLabel}
                  onChange={(e) => setSkillLabel(e.target.value)}
                  placeholder="e.g. Backend, Database, Cloud"
                  required
                  className="w-full rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    Icon Class
                  </label>
                  <select
                    value={skillIcon}
                    onChange={(e) => setSkillIcon(e.target.value)}
                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none"
                  >
                    <option value="fa-code">Code (fa-code)</option>
                    <option value="fa-database">Database (fa-database)</option>
                    <option value="fa-laptop-code">Frontend (fa-laptop-code)</option>
                    <option value="fa-toolbox">Tools (fa-toolbox)</option>
                    <option value="fa-server">Server (fa-server)</option>
                    <option value="fa-cloud">Cloud (fa-cloud)</option>
                    <option value="fa-lightbulb">Concepts (fa-lightbulb)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    Badge Color
                  </label>
                  <select
                    value={skillColor}
                    onChange={(e) => setSkillColor(e.target.value)}
                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none"
                  >
                    <option value="red">Red / Rose</option>
                    <option value="sky">Sky Blue</option>
                    <option value="emerald">Emerald Green</option>
                    <option value="purple">Purple</option>
                    <option value="amber">Amber / Gold</option>
                    <option value="blue">Royal Blue</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                  Skills (comma separated)
                </label>
                <textarea
                  rows={3}
                  value={skillItems}
                  onChange={(e) => setSkillItems(e.target.value)}
                  placeholder="PHP, Laravel, Next.js, REST API, MVC"
                  required
                  className="w-full rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setAddSkillModalOpen(false);
                    setEditingSkill(null);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-600/20 cursor-pointer"
                >
                  {busy
                    ? 'Saving...'
                    : editingSkill
                      ? 'Save Changes'
                      : 'Add Skill Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD PROJECT MODAL */}
      {addProjectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 max-w-2xl w-full p-6 my-8 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  Add New Project
                </h3>
                <p className="text-xs text-slate-500">
                  Fill in project details and upload a preview image.
                </p>
              </div>
              <button
                onClick={() => setAddProjectModalOpen(false)}
                className="p-2 rounded-xl bg-slate-100 text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <form onSubmit={handleAddProject} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    Project Title
                  </label>
                  <input
                    value={projTitle}
                    onChange={(e) => setProjTitle(e.target.value)}
                    placeholder="Project Title"
                    required
                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    Category
                  </label>
                  <input
                    value={projCategory}
                    onChange={(e) => setProjCategory(e.target.value)}
                    placeholder="e.g. Laravel / Full Stack"
                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    Upload Project Image
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      setProjImageFile(e.target.files?.[0] ?? null)
                    }
                    className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3.5 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-600 hover:file:bg-blue-100"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    Tags (comma separated)
                  </label>
                  <input
                    value={projTags}
                    onChange={(e) => setProjTags(e.target.value)}
                    placeholder="Laravel, MySQL"
                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    Live URL
                  </label>
                  <input
                    value={projLiveUrl}
                    onChange={(e) => setProjLiveUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    GitHub URL
                  </label>
                  <input
                    value={projGithubUrl}
                    onChange={(e) => setProjGithubUrl(e.target.value)}
                    placeholder="https://github.com/..."
                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                  Description (one bullet point per line)
                </label>
                <textarea
                  rows={3}
                  value={projDescription}
                  onChange={(e) => setProjDescription(e.target.value)}
                  placeholder="Write bullet points..."
                  className="w-full rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setAddProjectModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-bold shadow-md shadow-blue-600/20 cursor-pointer"
                >
                  <i className="fa-solid fa-plus mr-1.5"></i>
                  {busy ? 'Adding...' : 'Add Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT PROJECT MODAL */}
      {editingProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 max-w-2xl w-full p-6 my-8 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  Edit Project
                </h3>
                <p className="text-xs text-slate-500">
                  Update project details, links, or upload a new image.
                </p>
              </div>
              <button
                onClick={() => setEditingProject(null)}
                className="p-2 rounded-xl bg-slate-100 text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <form onSubmit={handleEditProjectSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    Project Title
                  </label>
                  <input
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    required
                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    Category
                  </label>
                  <input
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    Replace Image (Optional)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      setEditImageFile(e.target.files?.[0] ?? null)
                    }
                    className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3.5 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-600 hover:file:bg-blue-100"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    Tags (comma separated)
                  </label>
                  <input
                    value={editTags}
                    onChange={(e) => setEditTags(e.target.value)}
                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    Live URL
                  </label>
                  <input
                    value={editLiveUrl}
                    onChange={(e) => setEditLiveUrl(e.target.value)}
                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    GitHub URL
                  </label>
                  <input
                    value={editGithubUrl}
                    onChange={(e) => setEditGithubUrl(e.target.value)}
                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                  Description (one bullet per line)
                </label>
                <textarea
                  rows={4}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingProject(null)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-600/20 cursor-pointer"
                >
                  {busy ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW MESSAGE MODAL */}
      {viewingContact && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  {viewingContact.name}
                </h3>
                {viewingContact.phone && (
                  <a
                    href={`tel:${viewingContact.phone}`}
                    className="text-xs font-semibold text-emerald-600 hover:underline block mt-0.5"
                  >
                    <i className="fa-solid fa-phone mr-1"></i>
                    {viewingContact.phone}
                  </a>
                )}
                {viewingContact.email && (
                  <p className="text-xs font-medium text-blue-600">
                    {viewingContact.email}
                  </p>
                )}
              </div>
              <button
                onClick={() => setViewingContact(null)}
                className="p-2 rounded-xl bg-slate-100 text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>
            <div>
              <p className="text-xs font-bold uppercase text-slate-400">
                Subject
              </p>
              <p className="text-sm font-bold text-slate-800 mt-0.5">
                {viewingContact.subject}
              </p>
            </div>
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/70">
              <p className="text-sm text-slate-700 whitespace-pre-line leading-relaxed">
                {viewingContact.message || 'No message provided.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-2">
                {viewingContact.email && (
                  <a
                    href={`mailto:${viewingContact.email}?subject=Re: ${encodeURIComponent(
                      viewingContact.subject,
                    )}`}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
                  >
                    <i className="fa-solid fa-reply"></i> Reply via Email
                  </a>
                )}
                {viewingContact.phone && (
                  <a
                    href={`tel:${viewingContact.phone}`}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                  >
                    <i className="fa-solid fa-phone"></i> Call
                  </a>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleToggleContactRead(viewingContact)}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  {viewingContact.read ? 'Mark Unread' : 'Mark Read'}
                </button>
                <button
                  onClick={() => confirmDeleteContact(viewingContact)}
                  className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-30 lg:hidden"
        />
      )}

      {/* SUBTLE DARK STICKY SIDEBAR (NO SCROLLBAR, COLLAPSIBLE) */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen shrink-0 bg-slate-900/95 backdrop-blur-xl border-r border-slate-800/90 text-slate-200 flex flex-col justify-between transition-all duration-300 overflow-y-auto no-scrollbar ${
          sidebarCollapsed ? 'lg:w-20 p-3' : 'w-64 p-4'
        } ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          <div
            className={`flex flex-col items-center text-center border-b border-slate-800 ${
              sidebarCollapsed ? 'pb-3 mb-3' : 'pb-4 mb-4'
            }`}
          >
            <button
              onClick={() => setActiveTab('overview')}
              title={profile.name}
              className="inline-flex items-center justify-center bg-white/95 p-1.5 rounded-2xl shadow-lg cursor-pointer"
            >
              <img
                src="/images/logo.png"
                alt="Logo"
                className="h-8 w-8 object-contain"
              />
            </button>
            {!sidebarCollapsed && (
              <>
                <h1 className="font-bold text-white text-sm leading-tight mt-2">
                  {profile.name}
                </h1>
                <p className="text-[11px] text-slate-400 font-medium">
                  Admin Panel
                </p>
                <span className="mt-1 inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  Online
                </span>
              </>
            )}
          </div>

          <nav className="space-y-1 text-sm font-medium">
            {navItems.map((item) => (
              <button
                key={item.id}
                title={item.label}
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center ${
                  sidebarCollapsed ? 'justify-center px-2' : 'justify-between px-3.5'
                } py-2.5 rounded-xl transition cursor-pointer relative ${
                  activeTab === item.id
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                }`}
              >
                <span className="flex items-center gap-3">
                  <i className={`fa-solid ${item.icon} w-4 text-center`}></i>
                  {!sidebarCollapsed && <span>{item.label}</span>}
                </span>
                {!sidebarCollapsed &&
                  item.badge !== undefined &&
                  item.badge > 0 && (
                    <span
                      className={`px-2 py-0.5 text-[11px] font-bold rounded-full ${
                        activeTab === item.id
                          ? 'bg-white text-blue-600'
                          : 'bg-rose-500 text-white'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                {sidebarCollapsed &&
                  item.badge !== undefined &&
                  item.badge > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500"></span>
                  )}
              </button>
            ))}

            <button
              onClick={handleLogout}
              title="Logout"
              className={`w-full flex items-center ${
                sidebarCollapsed ? 'justify-center px-2' : 'gap-3 px-3.5'
              } py-2.5 rounded-xl text-slate-300 hover:text-rose-400 hover:bg-rose-500/10 transition cursor-pointer mt-1`}
            >
              <i className="fa-solid fa-right-from-bracket w-4 text-center"></i>
              {!sidebarCollapsed && <span>Logout</span>}
            </button>
          </nav>
        </div>

        <div className="mt-4">
          {!sidebarCollapsed ? (
            <div className="rounded-2xl bg-gradient-to-br from-slate-800 to-slate-800/60 border border-slate-700/70 p-3.5 text-center">
              <div className="w-9 h-9 mx-auto rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-600/30 mb-2">
                <i className="fa-solid fa-code text-xs"></i>
              </div>
              <p className="text-xs font-bold text-white leading-snug">
                Keep Your Portfolio Always Updated
              </p>
              <Link
                href="/"
                target="_blank"
                className="mt-2.5 inline-flex items-center justify-center gap-1.5 w-full rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold py-2 px-3 transition"
              >
                <span>Go Live</span>
                <i className="fa-solid fa-arrow-right text-[10px]"></i>
              </Link>
            </div>
          ) : (
            <Link
              href="/"
              target="_blank"
              title="View Live Portfolio"
              className="w-full h-10 rounded-xl bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center transition"
            >
              <i className="fa-solid fa-arrow-up-right-from-square text-xs"></i>
            </Link>
          )}
          {!sidebarCollapsed && (
            <p className="text-[11px] text-slate-500 text-center mt-3">
              &copy; {new Date().getFullYear()} {profile.name}
            </p>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* STICKY TOP HEADER */}
        <header className="sticky top-0 z-20 bg-white/85 backdrop-blur-xl border-b border-slate-200/70 px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 flex-1 max-w-md">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer"
              aria-label="Toggle Menu"
            >
              <i className="fa-solid fa-bars"></i>
            </button>
            <button
              onClick={() => setSidebarCollapsed((prev) => !prev)}
              className="hidden lg:inline-flex p-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-600 transition cursor-pointer"
              title={sidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
              aria-label="Collapse or Expand Sidebar"
            >
              <i
                className={`fa-solid ${
                  sidebarCollapsed ? 'fa-angles-right' : 'fa-angles-left'
                }`}
              ></i>
            </button>
            <div className="relative flex-1">
              <i className="fa-solid fa-magnifying-glass absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search projects or messages..."
                className="w-full rounded-xl bg-slate-100/80 border border-transparent focus:border-blue-300 focus:bg-white pl-10 pr-4 py-2 text-sm text-slate-700 placeholder-slate-400 focus:outline-none transition"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={toggleFullscreen}
              className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-blue-600 transition cursor-pointer"
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
              aria-label="Toggle Fullscreen"
            >
              <i
                className={`fa-solid ${
                  isFullscreen ? 'fa-compress' : 'fa-expand'
                } text-base`}
              ></i>
            </button>
            <button
              onClick={() => setActiveTab('contacts')}
              className="relative p-2 rounded-xl text-slate-500 hover:bg-slate-100 transition cursor-pointer"
              title="Messages"
            >
              <i className="fa-regular fa-bell text-lg"></i>
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>
            <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200">
              <img
                src={profile.avatar || '/images/saurabh_hero.png'}
                alt={profile.name}
                className="w-9 h-9 rounded-full object-cover border border-slate-200"
              />
              <div className="hidden sm:block text-left">
                <p className="text-sm font-bold text-slate-800 leading-tight">
                  {profile.name}
                </p>
                <p className="text-[11px] text-slate-400 font-medium">
                  Super Admin
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <>
              {/* Welcome Hero Banner */}
              <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-600 text-white p-6 sm:p-8 mb-6 shadow-xl shadow-blue-600/20">
                <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-white/10 blur-2xl"></div>
                <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="text-center md:text-left">
                    <p className="text-blue-100 text-sm font-medium">
                      Welcome Back,
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-extrabold mt-0.5">
                      {profile.name}! 👋
                    </h2>
                    <p className="text-blue-100 text-sm mt-2 max-w-md">
                      Manage your portfolio, projects and website settings from
                      here with ease.
                    </p>
                    <div className="mt-4 flex flex-wrap items-center justify-center md:justify-start gap-3">
                      <Link
                        href="/"
                        target="_blank"
                        className="inline-flex items-center gap-2 rounded-xl bg-white text-blue-600 hover:bg-blue-50 px-4 py-2 text-xs font-bold shadow-md transition"
                      >
                        View Website <i className="fa-solid fa-arrow-right"></i>
                      </Link>
                      <span className="text-xs font-semibold text-blue-100 tracking-wide">
                        Dream &bull; Code &bull; Achieve
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="hidden sm:flex items-center gap-2">
                      <span className="px-3 py-1.5 rounded-xl bg-white/15 backdrop-blur-md text-xs font-bold">
                        PHP
                      </span>
                      <span className="px-3 py-1.5 rounded-xl bg-white/15 backdrop-blur-md text-xs font-bold">
                        Laravel
                      </span>
                      <span className="px-3 py-1.5 rounded-xl bg-white/15 backdrop-blur-md text-xs font-bold">
                        Next.js
                      </span>
                    </div>
                    <img
                      src={profile.avatar || '/images/saurabh_hero.png'}
                      alt={profile.name}
                      className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border-2 border-white/40 shadow-lg bg-white/10"
                    />
                  </div>
                </div>
              </div>

              {/* 4 KPI Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-6">
                <div className="glass-card rounded-2xl p-5 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                      <i className="fa-solid fa-folder-open"></i>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-600 text-xs font-bold">
                      +{projects.length}
                    </span>
                  </div>
                  <div className="mt-4 flex items-end justify-between">
                    <div>
                      <p className="text-2xl font-extrabold text-slate-900">
                        {projects.length}
                      </p>
                      <p className="text-xs text-slate-500 font-medium mt-0.5">
                        Total Projects
                      </p>
                    </div>
                    <svg
                      className="w-20 h-9 text-blue-500"
                      viewBox="0 0 80 36"
                      fill="none"
                    >
                      <path
                        d="M2 30 C15 28, 22 14, 36 18 C48 22, 58 8, 78 6"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                </div>

                <div className="glass-card rounded-2xl p-5 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                      <i className="fa-solid fa-code"></i>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-600 text-xs font-bold">
                      Active
                    </span>
                  </div>
                  <div className="mt-4 flex items-end justify-between">
                    <div>
                      <p className="text-2xl font-extrabold text-slate-900">
                        {profile.experienceYears} Years
                      </p>
                      <p className="text-xs text-slate-500 font-medium mt-0.5">
                        Experience
                      </p>
                    </div>
                    <svg
                      className="w-20 h-9 text-purple-500"
                      viewBox="0 0 80 36"
                      fill="none"
                    >
                      <path
                        d="M2 32 C18 24, 28 26, 42 16 C54 8, 66 12, 78 4"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                </div>

                <div className="glass-card rounded-2xl p-5 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                      <i className="fa-solid fa-envelope-open-text"></i>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-600 text-xs font-bold">
                      +{unreadCount} new
                    </span>
                  </div>
                  <div className="mt-4 flex items-end justify-between">
                    <div>
                      <p className="text-2xl font-extrabold text-slate-900">
                        {unreadCount}
                      </p>
                      <p className="text-xs text-slate-500 font-medium mt-0.5">
                        Unread Messages
                      </p>
                    </div>
                    <svg
                      className="w-20 h-9 text-emerald-500"
                      viewBox="0 0 80 36"
                      fill="none"
                    >
                      <path
                        d="M2 28 C16 30, 26 18, 40 20 C54 22, 64 10, 78 8"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                </div>

                <div className="glass-card rounded-2xl p-5 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center">
                      <i className="fa-solid fa-users"></i>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-600 text-xs font-bold">
                      +{contacts.length}
                    </span>
                  </div>
                  <div className="mt-4 flex items-end justify-between">
                    <div>
                      <p className="text-2xl font-extrabold text-slate-900">
                        {contacts.length}
                      </p>
                      <p className="text-xs text-slate-500 font-medium mt-0.5">
                        Total Messages
                      </p>
                    </div>
                    <svg
                      className="w-20 h-9 text-amber-500"
                      viewBox="0 0 80 36"
                      fill="none"
                    >
                      <path
                        d="M2 30 C16 20, 28 24, 42 14 C56 6, 66 14, 78 6"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Middle Row */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-6">
                <div className="glass-card rounded-2xl p-5 lg:col-span-5 flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-slate-900 flex items-center gap-2">
                      <i className="fa-solid fa-chart-simple text-blue-600"></i>
                      Projects Overview
                    </h3>
                    <button
                      onClick={() => setActiveTab('projects')}
                      className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                    >
                      View All &rarr;
                    </button>
                  </div>
                  <div className="relative pt-2">
                    <div className="inline-block px-3 py-1 rounded-full bg-blue-600 text-white text-xs font-bold mb-2 float-right">
                      {projects.length} Projects
                    </div>
                    <svg
                      className="w-full h-40"
                      viewBox="0 0 360 120"
                      fill="none"
                    >
                      <defs>
                        <linearGradient
                          id="areaGrad"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#2563eb"
                            stopOpacity="0.25"
                          />
                          <stop
                            offset="100%"
                            stopColor="#2563eb"
                            stopOpacity="0.0"
                          />
                        </linearGradient>
                      </defs>
                      <path
                        d="M10 95 C60 75, 110 80, 160 60 C210 40, 260 45, 350 15 L350 115 L10 115 Z"
                        fill="url(#areaGrad)"
                      />
                      <path
                        d="M10 95 C60 75, 110 80, 160 60 C210 40, 260 45, 350 15"
                        stroke="#2563eb"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                      <circle cx="10" cy="95" r="4" fill="#2563eb" />
                      <circle cx="95" cy="75" r="4" fill="#2563eb" />
                      <circle cx="180" cy="54" r="4" fill="#2563eb" />
                      <circle cx="265" cy="38" r="4" fill="#2563eb" />
                      <circle
                        cx="350"
                        cy="15"
                        r="5"
                        fill="#2563eb"
                        stroke="#fff"
                        strokeWidth="2"
                      />
                    </svg>
                    <div className="flex justify-between text-[11px] text-slate-400 font-medium px-1">
                      <span>Jan</span>
                      <span>Feb</span>
                      <span>Mar</span>
                      <span>Apr</span>
                      <span>May</span>
                      <span>Jun</span>
                    </div>
                  </div>
                </div>

                <div className="glass-card rounded-2xl p-5 lg:col-span-4 flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-slate-900 flex items-center gap-2">
                      <i className="fa-solid fa-chart-pie text-blue-600"></i>
                      Skills Overview
                    </h3>
                    <button
                      onClick={() => setActiveTab('skills')}
                      className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                    >
                      View All &rarr;
                    </button>
                  </div>
                  <div className="flex items-center gap-5 my-auto">
                    <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
                      <svg
                        className="w-full h-full -rotate-90"
                        viewBox="0 0 36 36"
                      >
                        <circle
                          cx="18"
                          cy="18"
                          r="14"
                          fill="none"
                          stroke="#e2e8f0"
                          strokeWidth="4.5"
                        ></circle>
                        <circle
                          cx="18"
                          cy="18"
                          r="14"
                          fill="none"
                          stroke="#2563eb"
                          strokeWidth="4.5"
                          strokeDasharray="55 100"
                        ></circle>
                        <circle
                          cx="18"
                          cy="18"
                          r="14"
                          fill="none"
                          stroke="#60a5fa"
                          strokeWidth="4.5"
                          strokeDasharray="25 100"
                          strokeDashoffset="-55"
                        ></circle>
                      </svg>
                      <div className="absolute text-center">
                        <p className="text-lg font-extrabold text-slate-900 leading-none">
                          {skills.reduce((acc, s) => acc + s.items.length, 0)}+
                        </p>
                        <p className="text-[10px] text-slate-400 font-medium">
                          Skills
                        </p>
                      </div>
                    </div>
                    <ul className="space-y-2 text-xs font-medium text-slate-600 flex-1">
                      <li className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
                        PHP &amp; Laravel – 95%
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-blue-400"></span>
                        Next.js / React – 90%
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
                        MongoDB / SQL – 88%
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-slate-300"></span>
                        Tailwind / JS – 85%
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="glass-card rounded-2xl p-5 lg:col-span-3">
                  <h3 className="font-bold text-slate-900 flex items-center gap-2 mb-4">
                    <i className="fa-solid fa-bolt text-blue-600"></i> Quick
                    Actions
                  </h3>
                  <div className="grid grid-cols-2 gap-3 text-xs font-semibold">
                    <button
                      onClick={() => setActiveTab('projects')}
                      className="p-3.5 rounded-2xl bg-blue-50/70 hover:bg-blue-100/70 text-slate-800 flex flex-col items-center justify-center gap-2 transition text-center cursor-pointer"
                    >
                      <span className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center">
                        <i className="fa-solid fa-folder-plus"></i>
                      </span>
                      Add Project
                    </button>
                    <button
                      onClick={() => setActiveTab('resume')}
                      className="p-3.5 rounded-2xl bg-purple-50/70 hover:bg-purple-100/70 text-slate-800 flex flex-col items-center justify-center gap-2 transition text-center cursor-pointer"
                    >
                      <span className="w-9 h-9 rounded-xl bg-purple-600 text-white flex items-center justify-center">
                        <i className="fa-solid fa-file-pdf"></i>
                      </span>
                      Upload Resume
                    </button>
                    <button
                      onClick={() => setActiveTab('contacts')}
                      className="p-3.5 rounded-2xl bg-emerald-50/70 hover:bg-emerald-100/70 text-slate-800 flex flex-col items-center justify-center gap-2 transition text-center cursor-pointer"
                    >
                      <span className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
                        <i className="fa-solid fa-envelope"></i>
                      </span>
                      Messages
                    </button>
                    <button
                      onClick={() => setActiveTab('profile')}
                      className="p-3.5 rounded-2xl bg-amber-50/70 hover:bg-amber-100/70 text-slate-800 flex flex-col items-center justify-center gap-2 transition text-center cursor-pointer"
                    >
                      <span className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center">
                        <i className="fa-solid fa-gear"></i>
                      </span>
                      Settings
                    </button>
                  </div>
                </div>
              </div>

              {/* Bottom Row */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="glass-card rounded-2xl p-5 lg:col-span-5">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-slate-900 flex items-center gap-2">
                      <i className="fa-solid fa-briefcase text-blue-600"></i>
                      Recent Projects
                    </h3>
                    <button
                      onClick={() => setActiveTab('projects')}
                      className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                    >
                      View All &rarr;
                    </button>
                  </div>
                  <div className="space-y-3">
                    {filteredProjects.slice(0, 3).map((p) => (
                      <div
                        key={p._id}
                        className="flex items-center justify-between gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={p.image}
                            alt={p.title}
                            className="w-12 h-10 rounded-lg object-cover bg-slate-100 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-800 truncate">
                              {p.title}
                            </p>
                            <p className="text-xs text-slate-400 truncate">
                              {p.category}
                            </p>
                          </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-600 text-[11px] font-bold shrink-0">
                          Live
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="glass-card rounded-2xl p-5 lg:col-span-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-slate-900 flex items-center gap-2">
                      <i className="fa-solid fa-envelope text-blue-600"></i>
                      Recent Messages
                    </h3>
                    <button
                      onClick={() => setActiveTab('contacts')}
                      className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                    >
                      View All &rarr;
                    </button>
                  </div>
                  {filteredContacts.length === 0 ? (
                    <p className="text-sm text-slate-400">No messages yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {filteredContacts.slice(0, 3).map((c, idx) => {
                        const colors = [
                          'bg-blue-600',
                          'bg-purple-600',
                          'bg-emerald-600',
                        ];
                        return (
                          <div
                            key={c._id}
                            onClick={() => setViewingContact(c)}
                            className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 transition cursor-pointer"
                          >
                            <div
                              className={`w-9 h-9 rounded-full ${
                                colors[idx % 3]
                              } text-white font-bold text-sm flex items-center justify-center shrink-0`}
                            >
                              {c.name.charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-bold text-slate-800 truncate">
                                {c.name}
                              </p>
                              <p className="text-xs text-slate-400 truncate">
                                {c.subject}
                              </p>
                            </div>
                            <span className="text-[11px] text-slate-400 shrink-0">
                              {c.read ? 'Read' : 'New'}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="glass-card rounded-2xl p-5 lg:col-span-3 flex flex-col justify-between text-center">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
                      <i className="fa-solid fa-shield-halved text-emerald-600"></i>
                      Website Status
                    </h3>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-600 text-xs font-bold">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                      Online
                    </span>
                  </div>
                  <div className="my-4">
                    <div className="w-12 h-12 mx-auto rounded-full bg-emerald-500 text-white flex items-center justify-center text-xl shadow-lg shadow-emerald-500/25 mb-3">
                      <i className="fa-solid fa-check"></i>
                    </div>
                    <p className="font-bold text-slate-900">
                      Your Portfolio is Live!
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      All systems are running smoothly.
                    </p>
                  </div>
                  <Link
                    href="/"
                    target="_blank"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 hover:border-blue-500 hover:text-blue-600 py-2 px-4 text-xs font-semibold text-slate-700 transition"
                  >
                    View Website{' '}
                    <i className="fa-solid fa-arrow-right text-[10px]"></i>
                  </Link>
                </div>
              </div>
            </>
          )}

          {/* PROFILE TAB (ULTRA-PREMIUM) */}
          {activeTab === 'profile' && (
            <>
              <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center text-sm shadow-md">
                      <i className="fa-solid fa-sliders"></i>
                    </span>
                    Website Settings &amp; Profile
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    Customize your personal info, bio, and social links shown on your live portfolio.
                  </p>
                </div>
                <Link
                  href="/"
                  target="_blank"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/90 border border-slate-200 hover:border-blue-400 text-xs font-bold text-slate-700 hover:text-blue-600 shadow-xs transition self-start"
                >
                  <i className="fa-solid fa-arrow-up-right-from-square"></i>
                  Preview Live Site
                </Link>
              </div>
              <form
                onSubmit={handleProfileSave}
                className="glass-card rounded-3xl p-6 sm:p-8 space-y-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200/70">
                  <div className="flex items-center gap-4">
                    <img
                      src={avatarPreview}
                      alt={profile.name}
                      className="w-20 h-20 rounded-2xl object-cover border-2 border-blue-200 shadow-md bg-blue-50"
                    />
                    <div>
                      <h3 className="text-lg font-extrabold text-slate-900">
                        {profile.name}
                      </h3>
                      <p className="text-xs font-semibold text-blue-600">
                        {profile.role}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-1">
                        Displayed in Hero section &amp; Admin header
                      </p>
                    </div>
                  </div>
                  <div className="sm:max-w-xs w-full">
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Change Profile / Hero Image
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0] ?? null;
                        setAvatarFile(file);
                        if (file) {
                          setAvatarPreview(URL.createObjectURL(file));
                        }
                      }}
                      className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3.5 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-blue-50 file:text-blue-600 hover:file:bg-blue-100 cursor-pointer"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Full Name
                    </label>
                    <input
                      value={profile.name}
                      onChange={(e) =>
                        setProfile({ ...profile, name: e.target.value })
                      }
                      required
                      className="w-full rounded-2xl bg-slate-50/90 border border-slate-200 px-4 py-3 text-sm text-slate-900 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Role / Title
                    </label>
                    <input
                      value={profile.role}
                      onChange={(e) =>
                        setProfile({ ...profile, role: e.target.value })
                      }
                      required
                      className="w-full rounded-2xl bg-slate-50/90 border border-slate-200 px-4 py-3 text-sm text-slate-900 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Public Email
                    </label>
                    <input
                      type="email"
                      value={profile.email}
                      onChange={(e) =>
                        setProfile({ ...profile, email: e.target.value })
                      }
                      className="w-full rounded-2xl bg-slate-50/90 border border-slate-200 px-4 py-3 text-sm text-slate-900 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Phone
                    </label>
                    <input
                      value={profile.phone}
                      onChange={(e) =>
                        setProfile({ ...profile, phone: e.target.value })
                      }
                      className="w-full rounded-2xl bg-slate-50/90 border border-slate-200 px-4 py-3 text-sm text-slate-900 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Location
                    </label>
                    <input
                      value={profile.location}
                      onChange={(e) =>
                        setProfile({ ...profile, location: e.target.value })
                      }
                      className="w-full rounded-2xl bg-slate-50/90 border border-slate-200 px-4 py-3 text-sm text-slate-900 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Experience (Years)
                    </label>
                    <input
                      value={profile.experienceYears}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          experienceYears: e.target.value,
                        })
                      }
                      className="w-full rounded-2xl bg-slate-50/90 border border-slate-200 px-4 py-3 text-sm text-slate-900 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      GitHub URL
                    </label>
                    <input
                      value={profile.github}
                      onChange={(e) =>
                        setProfile({ ...profile, github: e.target.value })
                      }
                      className="w-full rounded-2xl bg-slate-50/90 border border-slate-200 px-4 py-3 text-sm text-slate-900 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      LinkedIn URL
                    </label>
                    <input
                      value={profile.linkedin}
                      onChange={(e) =>
                        setProfile({ ...profile, linkedin: e.target.value })
                      }
                      className="w-full rounded-2xl bg-slate-50/90 border border-slate-200 px-4 py-3 text-sm text-slate-900 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Hero Tagline
                  </label>
                  <input
                    value={profile.tagline}
                    onChange={(e) =>
                      setProfile({ ...profile, tagline: e.target.value })
                    }
                    className="w-full rounded-2xl bg-slate-50/90 border border-slate-200 px-4 py-3 text-sm text-slate-900 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    About Me Bio
                  </label>
                  <textarea
                    rows={3}
                    value={profile.bio}
                    onChange={(e) =>
                      setProfile({ ...profile, bio: e.target.value })
                    }
                    className="w-full rounded-2xl bg-slate-50/90 border border-slate-200 px-4 py-3 text-sm text-slate-900 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition"
                  />
                </div>
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-60 px-7 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/25 transition cursor-pointer"
                  >
                    <i className="fa-solid fa-floppy-disk"></i>
                    {busy ? 'Saving...' : 'Save Website Settings'}
                  </button>
                </div>
              </form>
            </>
          )}

          {/* RESUME TAB (ULTRA-PREMIUM WITH LIVE PDF PREVIEW) */}
          {activeTab === 'resume' && (
            <>
              <div className="mb-6">
                <h2 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-500 to-pink-600 text-white flex items-center justify-center text-sm shadow-md">
                    <i className="fa-solid fa-file-pdf"></i>
                  </span>
                  Resume Manager
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Upload a new PDF resume, update the download filename, and preview live.
                </p>
              </div>
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                <div className="glass-card rounded-3xl p-6 space-y-6 xl:col-span-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-gradient-to-r from-slate-900 to-blue-950 text-white shadow-lg">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-xl bg-rose-500/20 border border-rose-400/30 text-rose-300 flex items-center justify-center shrink-0">
                        <i className="fa-solid fa-file-pdf text-xl"></i>
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-sm truncate">
                          {resumeFilename}
                        </p>
                        <p className="text-[11px] text-slate-300">
                          Served at <code>/api/resume</code>
                        </p>
                      </div>
                    </div>
                    <a
                      href="/api/resume?download=1"
                      download={resumeFilename}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 px-4 py-2 text-xs font-bold text-white transition shrink-0"
                    >
                      <i className="fa-solid fa-download"></i> Download
                    </a>
                  </div>

                  <form onSubmit={handleResumeUpload} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                        Download Filename
                      </label>
                      <input
                        value={resumeFilename}
                        onChange={(e) => setResumeFilename(e.target.value)}
                        className="w-full rounded-2xl bg-slate-50/90 border border-slate-200 px-4 py-3 text-sm text-slate-900 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                        Upload New PDF (Max 10MB)
                      </label>
                      <div className="rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50/40 p-4 text-center">
                        <input
                          type="file"
                          accept="application/pdf"
                          onChange={(e) =>
                            setResumeFile(e.target.files?.[0] ?? null)
                          }
                          className="w-full text-xs text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-blue-600 file:text-white hover:file:bg-blue-700 cursor-pointer"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      disabled={busy}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-60 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/25 cursor-pointer transition"
                    >
                      <i className="fa-solid fa-cloud-arrow-up"></i>
                      {busy ? 'Uploading...' : 'Update Resume'}
                    </button>
                  </form>
                </div>

                <div className="glass-card rounded-3xl p-4 sm:p-5 xl:col-span-7">
                  <div className="flex items-center justify-between mb-3 px-1">
                    <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                      <i className="fa-regular fa-eye text-blue-600"></i> Live
                      Resume Preview
                    </h3>
                    <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                      Active PDF
                    </span>
                  </div>
                  <iframe
                    src="/api/resume#toolbar=1"
                    title="Admin Resume Preview"
                    className="w-full h-[460px] rounded-2xl border border-slate-200 bg-white"
                  />
                </div>
              </div>
            </>
          )}

          {/* PROJECTS TAB (FULL CRUD — ADD OPENS IN MODAL) */}
          {activeTab === 'projects' && (
            <>
              <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-extrabold text-slate-900">
                    Manage Projects
                  </h2>
                  <p className="text-sm text-slate-500">
                    Create, edit, or delete portfolio projects ({filteredProjects.length} total).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAddProjectModalOpen(true)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold px-5 py-2.5 shadow-lg shadow-blue-600/25 transition cursor-pointer shrink-0"
                >
                  <i className="fa-solid fa-plus"></i>
                  Add New Project
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredProjects.map((p) => (
                  <div
                    key={p._id}
                    className="glass-card rounded-2xl overflow-hidden flex flex-col justify-between group"
                  >
                    <div>
                      <div className="relative">
                        <img
                          src={p.image}
                          alt={p.title}
                          className="w-full h-40 object-cover bg-slate-100"
                        />
                        <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-lg bg-white/90 text-[11px] font-bold text-slate-700">
                          {p.category}
                        </span>
                      </div>
                      <div className="p-4">
                        <h4 className="font-bold text-slate-900">{p.title}</h4>
                        <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                          {p.description}
                        </p>
                      </div>
                    </div>
                    <div className="px-4 pb-4 pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-1">
                        {p.tags.slice(0, 2).map((tag) => (
                          <span
                            key={tag}
                            className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-medium"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => openEditProject(p)}
                          className="text-xs font-semibold text-blue-600 hover:text-blue-700 px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 transition cursor-pointer"
                          title="Edit Project"
                        >
                          <i className="fa-solid fa-pen-to-square mr-1"></i>
                          Edit
                        </button>
                        <button
                          onClick={() => confirmDeleteProject(p)}
                          className="text-xs font-semibold text-rose-600 hover:text-rose-700 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 transition cursor-pointer"
                          title="Delete Project"
                        >
                          <i className="fa-solid fa-trash"></i>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* SKILLS TAB (FULL CRUD) */}
          {activeTab === 'skills' && (
            <>
              <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center text-sm shadow-md">
                      <i className="fa-solid fa-layer-group"></i>
                    </span>
                    Manage Technical Skills
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    Add, edit, or delete skill categories shown dynamically on your portfolio ({skills.length} categories).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSkillLabel('');
                    setSkillIcon('fa-code');
                    setSkillColor('blue');
                    setSkillItems('');
                    setAddSkillModalOpen(true);
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold px-5 py-2.5 shadow-lg shadow-blue-600/25 transition cursor-pointer shrink-0"
                >
                  <i className="fa-solid fa-plus"></i>
                  Add Skill Category
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {skills.map((group) => {
                  const palette =
                    ADMIN_SKILL_COLORS[group.color] ?? ADMIN_SKILL_COLORS.blue;
                  return (
                    <div
                      key={group._id}
                      className="glass-card rounded-2xl p-6 flex flex-col justify-between gap-4 hover:shadow-xl transition"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-3 mb-4">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm ${palette.iconBg}`}
                            >
                              <i className={`fa-solid ${group.icon}`}></i>
                            </div>
                            <div>
                              <h3 className="font-extrabold text-slate-900 text-base">
                                {group.label}
                              </h3>
                              <p className="text-xs text-slate-400 font-medium">
                                {group.items.length} skills
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => openEditSkill(group)}
                              className="text-xs font-semibold text-blue-600 hover:text-blue-700 px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 transition cursor-pointer"
                            >
                              <i className="fa-solid fa-pen-to-square mr-1"></i>
                              Edit
                            </button>
                            <button
                              onClick={() => confirmDeleteSkill(group)}
                              className="text-xs font-semibold text-rose-600 hover:text-rose-700 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 transition cursor-pointer"
                              title="Delete Skill Category"
                            >
                              <i className="fa-solid fa-trash"></i>
                            </button>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {group.items.map((item) => (
                            <span
                              key={item}
                              className={`text-xs font-medium px-3.5 py-1.5 rounded-full border ${palette.pill}`}
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* CONTACTS TAB (PREMIUM INBOX UI + FULL CRUD) */}
          {activeTab === 'contacts' && (
            <>
              <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2.5">
                    <span>Inbox &amp; Enquiries</span>
                    {unreadCount > 0 && (
                      <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-blue-600 text-white">
                        {unreadCount} New
                      </span>
                    )}
                  </h2>
                  <p className="text-sm text-slate-500 mt-0.5">
                    Manage leads from your quick enquiry modal and footer contact form.
                  </p>
                </div>

                {/* Filter Tabs */}
                <div className="inline-flex items-center gap-1.5 p-1 rounded-xl bg-white/80 border border-slate-200/80 shadow-xs self-start">
                  {(
                    [
                      { key: 'all', label: `All (${filteredContacts.length})` },
                      {
                        key: 'unread',
                        label: `Unread (${filteredContacts.filter((c) => !c.read).length})`,
                      },
                      {
                        key: 'read',
                        label: `Read (${filteredContacts.filter((c) => c.read).length})`,
                      },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setMessageFilter(tab.key)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                        messageFilter === tab.key
                          ? 'bg-blue-600 text-white shadow-sm'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {(() => {
                const visibleContacts = filteredContacts.filter((c) => {
                  if (messageFilter === 'unread') return !c.read;
                  if (messageFilter === 'read') return c.read;
                  return true;
                });

                if (visibleContacts.length === 0) {
                  return (
                    <div className="glass-card rounded-3xl p-12 text-center">
                      <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-2xl mb-3">
                        <i className="fa-regular fa-envelope-open"></i>
                      </div>
                      <h4 className="font-bold text-slate-800 text-base">
                        No messages in this view
                      </h4>
                      <p className="text-xs text-slate-500 mt-1">
                        New inquiries from your portfolio will appear here.
                      </p>
                    </div>
                  );
                }

                const avatarGradients = [
                  'from-blue-600 to-indigo-600',
                  'from-emerald-500 to-teal-600',
                  'from-purple-600 to-pink-600',
                  'from-amber-500 to-orange-600',
                ];

                return (
                  <div className="grid grid-cols-1 gap-4">
                    {visibleContacts.map((c, idx) => (
                      <div
                        key={c._id}
                        className={`glass-card rounded-2xl p-5 transition-all hover:shadow-xl hover:-translate-y-0.5 ${
                          !c.read ? 'border-l-4 border-l-blue-600' : ''
                        }`}
                      >
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                          <div className="flex items-start gap-4 min-w-0">
                            <div
                              className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${
                                avatarGradients[idx % avatarGradients.length]
                              } text-white font-extrabold text-lg flex items-center justify-center shrink-0 shadow-md`}
                            >
                              {c.name.charAt(0).toUpperCase()}
                            </div>

                            <div className="space-y-1.5 min-w-0 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h4 className="font-extrabold text-slate-900 text-base">
                                  {c.name}
                                </h4>
                                <span
                                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[11px] font-bold rounded-full ${
                                    c.read
                                      ? 'bg-slate-100 text-slate-500'
                                      : 'bg-blue-50 text-blue-600 border border-blue-200/80'
                                  }`}
                                >
                                  {!c.read && (
                                    <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse"></span>
                                  )}
                                  {c.read ? 'Read' : 'New Lead'}
                                </span>
                                <span className="px-2.5 py-0.5 text-[11px] font-semibold rounded-full bg-indigo-50 text-indigo-600">
                                  {c.subject}
                                </span>
                              </div>

                              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                                {c.phone && (
                                  <a
                                    href={`tel:${c.phone}`}
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-bold hover:bg-emerald-100 transition"
                                  >
                                    <i className="fa-solid fa-phone text-[10px]"></i>
                                    {c.phone}
                                  </a>
                                )}
                                {c.email && (
                                  <a
                                    href={`mailto:${c.email}`}
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-semibold hover:bg-blue-100 transition truncate max-w-xs"
                                  >
                                    <i className="fa-regular fa-envelope text-[10px]"></i>
                                    {c.email}
                                  </a>
                                )}
                                {c.createdAt && (
                                  <span className="text-[11px] text-slate-400 font-medium">
                                    <i className="fa-regular fa-clock mr-1"></i>
                                    {new Date(c.createdAt).toLocaleDateString(
                                      'en-IN',
                                      {
                                        day: '2-digit',
                                        month: 'short',
                                        year: 'numeric',
                                      },
                                    )}
                                  </span>
                                )}
                              </div>

                              <p className="text-sm text-slate-600 leading-relaxed line-clamp-2 pt-0.5">
                                {c.message || (
                                  <span className="italic text-slate-400">
                                    No message provided.
                                  </span>
                                )}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                            <button
                              onClick={() => setViewingContact(c)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white text-xs font-bold transition cursor-pointer"
                            >
                              <i className="fa-regular fa-eye"></i> View
                            </button>
                            <button
                              onClick={() => handleToggleContactRead(c)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white text-xs font-bold transition cursor-pointer"
                            >
                              <i
                                className={`fa-solid ${
                                  c.read ? 'fa-envelope' : 'fa-check-double'
                                }`}
                              ></i>
                              {c.read ? 'Unread' : 'Mark Read'}
                            </button>
                            <button
                              onClick={() => confirmDeleteContact(c)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white text-xs font-bold transition cursor-pointer"
                              title="Delete Message"
                            >
                              <i className="fa-solid fa-trash"></i>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </>
          )}

          {/* SECURITY TAB (2 SEPARATE FORMS: EMAIL & PASSWORD) */}
          {activeTab === 'security' && (
            <>
              <div className="mb-6">
                <h2 className="text-2xl font-extrabold text-slate-900">
                  Change Password &amp; Login
                </h2>
                <p className="text-sm text-slate-500">
                  Manage your admin login email ({adminEmail}) and password
                  separately.
                </p>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Form 1: Change Login Email */}
                <form
                  onSubmit={handleUpdateEmail}
                  className="glass-card rounded-2xl p-6 space-y-5 flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                        <i className="fa-solid fa-envelope"></i>
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900">
                          Change Login Email
                        </h3>
                        <p className="text-xs text-slate-500">
                          Update the email used to sign in.
                        </p>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">
                        New Login Email
                      </label>
                      <input
                        type="email"
                        required
                        value={newEmail}
                        onChange={(e) => setNewEmail(e.target.value)}
                        className="w-full rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">
                        Current Password (Required)
                      </label>
                      <input
                        type="password"
                        required
                        value={emailCurrentPassword}
                        onChange={(e) =>
                          setEmailCurrentPassword(e.target.value)
                        }
                        placeholder="Verify with current password"
                        className="w-full rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full sm:w-fit rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/20 cursor-pointer"
                  >
                    {busy ? 'Updating...' : 'Update Login Email'}
                  </button>
                </form>

                {/* Form 2: Change Password */}
                <form
                  onSubmit={handleUpdatePassword}
                  className="glass-card rounded-2xl p-6 space-y-5 flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                      <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                        <i className="fa-solid fa-key"></i>
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900">
                          Change Password
                        </h3>
                        <p className="text-xs text-slate-500">
                          Set a strong new password for your account.
                        </p>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">
                        Current Password
                      </label>
                      <input
                        type="password"
                        required
                        value={passCurrentPassword}
                        onChange={(e) => setPassCurrentPassword(e.target.value)}
                        placeholder="Enter current password"
                        className="w-full rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">
                        New Password
                      </label>
                      <input
                        type="password"
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Enter new password"
                        className="w-full rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">
                        Confirm New Password
                      </label>
                      <input
                        type="password"
                        required
                        value={confirmNewPassword}
                        onChange={(e) => setConfirmNewPassword(e.target.value)}
                        placeholder="Re-enter new password"
                        className="w-full rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full sm:w-fit rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-600/20 cursor-pointer"
                  >
                    {busy ? 'Updating...' : 'Update Password'}
                  </button>
                </form>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
