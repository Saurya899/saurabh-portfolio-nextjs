'use client';

import React, { useEffect, useState } from 'react';
import type { IProfile, IProject } from '@/lib/schemas';

interface PortfolioClientProps {
  profile: IProfile;
  projects: IProject[];
  resumeFilename: string;
}

export default function PortfolioClient({
  profile,
  projects,
  resumeFilename,
}: PortfolioClientProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [resumeModalOpen, setResumeModalOpen] = useState(false);
  const [enquiryModalOpen, setEnquiryModalOpen] = useState(false);

  // Enquiry Modal state
  const [enquiryName, setEnquiryName] = useState('');
  const [enquiryPhone, setEnquiryPhone] = useState('');
  const [enquiryMessage, setEnquiryMessage] = useState('');
  const [enquiryStatus, setEnquiryStatus] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [enquirySubmitting, setEnquirySubmitting] = useState(false);

  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactSubject, setContactSubject] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactStatus, setContactStatus] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const sections = document.querySelectorAll('section[id]');
      let current = 'home';
      const scrollPosition = window.scrollY + 140;

      sections.forEach((section) => {
        const el = section as HTMLElement;
        if (
          scrollPosition >= el.offsetTop &&
          scrollPosition < el.offsetTop + el.offsetHeight
        ) {
          current = el.getAttribute('id') || 'home';
        }
      });

      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 50
      ) {
        current = 'contact';
      }

      setActiveSection(current);
      setShowBackToTop(window.scrollY > 300);
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactStatus(null);
    const cleanedPhone = contactPhone.trim();
    if (!/^[6-9]\d{9}$/.test(cleanedPhone)) {
      setContactStatus({
        type: 'error',
        text: 'Please enter a valid 10-digit mobile number starting with 6, 7, 8, or 9.',
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: contactName,
          phone: cleanedPhone,
          subject: contactSubject || 'Portfolio Inquiry',
          message: contactMessage,
          source: 'footer',
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Failed to send');
      }
      setContactStatus({
        type: 'success',
        text: 'Thank you! Your message has been sent successfully.',
      });
      setContactName('');
      setContactPhone('');
      setContactSubject('');
      setContactMessage('');
    } catch (err) {
      setContactStatus({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Something went wrong. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnquiryStatus(null);
    const cleanedPhone = enquiryPhone.trim();
    if (!/^[6-9]\d{9}$/.test(cleanedPhone)) {
      setEnquiryStatus({
        type: 'error',
        text: 'Please enter a valid 10-digit mobile number starting with 6, 7, 8, or 9.',
      });
      return;
    }

    setEnquirySubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: enquiryName.trim(),
          phone: cleanedPhone,
          message: enquiryMessage.trim(),
          subject: 'Quick Enquiry (Modal)',
          source: 'enquiry',
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit enquiry');
      }
      setEnquiryStatus({
        type: 'success',
        text: 'Thank you! Your enquiry has been submitted successfully.',
      });
      setEnquiryName('');
      setEnquiryPhone('');
      setEnquiryMessage('');
      setTimeout(() => {
        setEnquiryModalOpen(false);
        setEnquiryStatus(null);
      }, 900);
    } catch (err) {
      setEnquiryStatus({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Something went wrong. Please try again.',
      });
    } finally {
      setEnquirySubmitting(false);
    }
  };

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'experience', label: 'Experience' },
    { id: 'projects', label: 'Projects' },
    { id: 'contact', label: 'Contact' },
  ];

  return (
    <>
      {/* 1. HEADER / NAVIGATION BAR */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-2xs transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <a href="#home" className="flex items-center gap-3 group">
              <img
                src="/images/logo.png"
                alt={`${profile.name} Logo`}
                className="w-11 h-11 object-contain rounded-full transition-transform duration-300 group-hover:scale-105"
              />
              <div className="flex flex-col">
                <span className="font-extrabold text-slate-900 text-lg leading-tight tracking-tight">
                  {profile.name}
                </span>
                <span className="text-xs text-slate-500 font-medium">
                  {profile.role}
                </span>
              </div>
            </a>

            <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
              {navItems.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={
                    activeSection === item.id
                      ? 'px-4 py-2 rounded-xl text-xs font-bold text-blue-600 bg-blue-50 border border-blue-200/80 shadow-2xs transition-all duration-200'
                      : 'px-4 py-2 rounded-xl text-xs font-medium text-slate-600 bg-transparent border border-transparent hover:bg-slate-100 hover:text-slate-900 transition-all duration-200'
                  }
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <div className="hidden sm:flex items-center gap-2.5">
              <a
                href="tel:+917705839870"
                className="inline-flex items-center gap-1.5 text-slate-700 hover:text-blue-600 bg-slate-100 hover:bg-blue-50 border border-slate-200/80 text-xs font-bold px-3.5 py-2.5 rounded-xl transition-all"
                title="Call 7705839870"
              >
                <i className="fa-solid fa-phone text-blue-600 text-xs"></i>
                <span className="hidden xl:inline">7705839870</span>
              </a>
              <button
                type="button"
                onClick={() => setResumeModalOpen(true)}
                className="inline-flex items-center gap-2 bg-[#2563eb] hover:bg-blue-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md shadow-blue-500/20 transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 cursor-pointer"
              >
                <i className="fa-regular fa-file-lines text-xs"></i>
                Resume
              </button>
              <button
                type="button"
                onClick={() => {
                  setEnquiryStatus(null);
                  setEnquiryModalOpen(true);
                }}
                className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md transition-all duration-300 hover:-translate-y-0.5 cursor-pointer"
              >
                <i className="fa-solid fa-paper-plane text-xs"></i>
                Enquiry
              </button>
            </div>

            <button
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="md:hidden p-2.5 rounded-xl text-slate-600 hover:bg-slate-100 focus:outline-none cursor-pointer"
              aria-label="Toggle Menu"
            >
              <i className="fa-solid fa-bars text-xl"></i>
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-b border-slate-200 bg-white px-4 pt-2 pb-6 space-y-2">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-4 py-2.5 rounded-xl text-sm ${
                  activeSection === item.id
                    ? 'font-bold text-blue-600 bg-blue-50'
                    : 'font-semibold text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </a>
            ))}
            <div className="pt-2 space-y-2">
              <a
                href="tel:+917705839870"
                className="w-full inline-flex justify-center items-center gap-2 bg-slate-100 text-slate-800 text-sm font-bold py-2.5 rounded-xl border border-slate-200"
              >
                <i className="fa-solid fa-phone text-blue-600"></i> Call
                7705839870
              </a>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setResumeModalOpen(true);
                  }}
                  className="w-full inline-flex justify-center items-center gap-2 bg-blue-600 text-white text-sm font-bold py-3 rounded-xl shadow-md cursor-pointer"
                >
                  <i className="fa-regular fa-file-lines"></i> Resume
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setEnquiryStatus(null);
                    setEnquiryModalOpen(true);
                  }}
                  className="w-full inline-flex justify-center items-center gap-2 bg-slate-900 text-white text-sm font-bold py-3 rounded-xl shadow-md cursor-pointer"
                >
                  <i className="fa-solid fa-paper-plane"></i> Enquiry
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* 2. HERO SECTION */}
        <section
          id="home"
          className="relative pt-8 pb-6 lg:pt-12 lg:pb-10 overflow-hidden bg-gradient-to-b from-blue-50/70 via-slate-50/50 to-white"
        >
          <div className="absolute top-10 left-1/4 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute top-40 right-10 w-80 h-80 bg-red-400/10 rounded-full blur-3xl pointer-events-none"></div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
              <div className="lg:col-span-5 space-y-4">
                <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-xs font-semibold px-3.5 py-1 rounded-full shadow-2xs">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  Available for New Opportunities
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-4xl xl:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
                  PHP &{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-600 via-rose-500 to-red-500 relative">
                    Laravel
                  </span>
                  <br className="hidden sm:block" /> Full Stack Developer
                </h1>

                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed font-normal max-w-md">
                  {profile.tagline}
                </p>

                <div className="grid grid-cols-3 gap-2 pt-1">
                  <div className="bg-white/90 backdrop-blur-md p-2.5 rounded-xl border border-slate-200/80 shadow-2xs flex items-center gap-2 hover:border-blue-300 transition-all">
                    <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 text-xs">
                      <i className="fa-regular fa-calendar-check"></i>
                    </div>
                    <div className="min-w-0">
                      <div className="font-extrabold text-slate-900 text-xs leading-none truncate">
                        {profile.experienceYears}
                      </div>
                      <div className="text-slate-500 text-[10px] font-medium mt-0.5 truncate">
                        Years Exp.
                      </div>
                    </div>
                  </div>
                  <div className="bg-white/90 backdrop-blur-md p-2.5 rounded-xl border border-slate-200/80 shadow-2xs flex items-center gap-2 hover:border-blue-300 transition-all">
                    <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 text-xs">
                      <i className="fa-solid fa-folder-open"></i>
                    </div>
                    <div className="min-w-0">
                      <div className="font-extrabold text-slate-900 text-xs leading-none truncate">
                        {projects.length}+
                      </div>
                      <div className="text-slate-500 text-[10px] font-medium mt-0.5 truncate">
                        Live Projects
                      </div>
                    </div>
                  </div>
                  <div className="bg-white/90 backdrop-blur-md p-2.5 rounded-xl border border-slate-200/80 shadow-2xs flex items-center gap-2 hover:border-blue-300 transition-all">
                    <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 text-xs">
                      <i className="fa-solid fa-location-dot"></i>
                    </div>
                    <div className="min-w-0">
                      <div className="font-extrabold text-slate-900 text-[11px] leading-tight truncate">
                        {profile.location}
                      </div>
                      <div className="text-slate-500 text-[10px] font-medium truncate">
                        Location
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2 flex-wrap sm:flex-nowrap">
                  <a
                    href="#projects"
                    className="inline-flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-md shadow-blue-600/20 transition-all duration-300 hover:-translate-y-0.5 whitespace-nowrap"
                  >
                    View My Projects{' '}
                    <i className="fa-solid fa-arrow-right text-[10px]"></i>
                  </a>
                  <button
                    type="button"
                    onClick={() => setResumeModalOpen(true)}
                    className="inline-flex items-center justify-center gap-1.5 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs px-3.5 py-2.5 rounded-xl border border-slate-200/90 shadow-2xs transition-all hover:border-slate-300 whitespace-nowrap cursor-pointer"
                  >
                    <i className="fa-regular fa-file-lines text-slate-400"></i>
                    Resume
                  </button>
                  <a
                    href="tel:+917705839870"
                    className="inline-flex items-center justify-center gap-1.5 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs px-3.5 py-2.5 rounded-xl border border-slate-200/90 shadow-2xs transition-all hover:border-slate-300 whitespace-nowrap"
                  >
                    <i className="fa-solid fa-phone text-blue-600"></i>
                    Contact Me
                  </a>
                </div>
              </div>

              <div className="lg:col-span-7 relative flex justify-center lg:justify-end items-end self-end pt-4 lg:pt-0">
                <div className="relative w-full flex justify-center lg:justify-end items-end overflow-visible">
                  <img
                    src={profile.avatar || '/images/saurabh_hero.png'}
                    alt={`${profile.name} - ${profile.role}`}
                    className="w-full h-auto object-contain max-h-[500px] sm:max-h-[560px] lg:max-h-[640px] scale-105 lg:scale-110 transform origin-bottom-right transition-transform duration-500"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. ABOUT ME & EDUCATION SECTION */}
        <section id="about" className="pt-8 pb-16 lg:pt-12 lg:pb-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              <div className="lg:col-span-4 space-y-4">
                <div className="flex items-center gap-2 text-red-500 text-xs font-bold uppercase tracking-wider">
                  <span className="w-5 h-0.5 bg-red-500 inline-block"></span>
                  ABOUT ME
                </div>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                  Who I Am
                </h2>
                <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
                  {profile.bio}
                </p>
                <div className="pt-1 pb-1">
                  <span className="font-signature text-3xl sm:text-4xl text-slate-800 block">
                    {profile.name}
                  </span>
                </div>
                <a
                  href="#contact"
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-full border border-blue-200 text-blue-600 font-semibold text-xs hover:bg-blue-600 hover:text-white transition bg-blue-50/50 shadow-2xs"
                >
                  Learn More{' '}
                  <i className="fa-solid fa-arrow-right text-[10px]"></i>
                </a>
              </div>

              <div className="lg:col-span-4 grid grid-cols-2 gap-4">
                {[
                  {
                    icon: 'fa-layer-group',
                    title: 'PHP & Laravel',
                    sub: 'Backend Development',
                  },
                  {
                    icon: 'fa-database',
                    title: 'MySQL & MongoDB',
                    sub: 'Database Design',
                  },
                  {
                    icon: 'fa-network-wired',
                    title: 'REST APIs',
                    sub: 'API Development',
                  },
                  {
                    icon: 'fa-laptop-code',
                    title: 'Full Stack',
                    sub: 'Frontend + Backend',
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="bg-slate-50/60 p-4 rounded-2xl border border-slate-200/70 hover:bg-blue-50/50 hover:border-blue-200 transition-all group"
                  >
                    <div className="w-9 h-9 rounded-full bg-blue-100/70 text-blue-600 flex items-center justify-center mb-3 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                      <i className={`fa-solid ${item.icon} text-sm`}></i>
                    </div>
                    <h3 className="font-bold text-slate-900 text-xs sm:text-sm">
                      {item.title}
                    </h3>
                    <p className="text-slate-400 text-[11px] font-medium mt-0.5">
                      {item.sub}
                    </p>
                  </div>
                ))}
              </div>

              <div className="lg:col-span-4 lg:border-l lg:border-slate-200/60 lg:pl-8">
                <div className="flex items-center gap-2.5 mb-5">
                  <i className="fa-solid fa-graduation-cap text-blue-600 text-base"></i>
                  <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider">
                    EDUCATION
                  </h3>
                </div>
                <div className="relative pl-5 space-y-5 before:absolute before:left-1.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                  <div className="relative">
                    <span className="absolute -left-[1.35rem] top-1 w-2.5 h-2.5 rounded-full bg-blue-600 ring-4 ring-blue-100"></span>
                    <span className="text-[11px] font-extrabold text-blue-600 block">
                      2025
                    </span>
                    <h4 className="font-bold text-slate-900 text-xs sm:text-sm">
                      Diploma in Computer Science &amp; Engineering
                    </h4>
                    <p className="text-slate-500 text-[11px] mt-0.5">
                      Government Polytechnic, Jaunpur
                    </p>
                    <span className="inline-block bg-slate-100 text-slate-600 text-[10px] font-medium px-2 py-0.5 rounded-md mt-1">
                      Percentage: 74%
                    </span>
                  </div>
                  <div className="relative">
                    <span className="absolute -left-[1.35rem] top-1 w-2.5 h-2.5 rounded-full bg-blue-600 ring-4 ring-blue-100"></span>
                    <span className="text-[11px] font-extrabold text-blue-600 block">
                      2022
                    </span>
                    <h4 className="font-bold text-slate-900 text-xs sm:text-sm">
                      Intermediate (12th)
                    </h4>
                    <p className="text-slate-500 text-[11px] mt-0.5">
                      Patwa Adarsh I.C., K.P.M.B.R., Rampur, Sultanpur
                    </p>
                    <span className="inline-block bg-slate-100 text-slate-600 text-[10px] font-medium px-2 py-0.5 rounded-md mt-1">
                      Percentage: 70.2%
                    </span>
                  </div>
                  <div className="relative">
                    <span className="absolute -left-[1.35rem] top-1 w-2.5 h-2.5 rounded-full bg-blue-600 ring-4 ring-blue-100"></span>
                    <span className="text-[11px] font-extrabold text-blue-600 block">
                      2020
                    </span>
                    <h4 className="font-bold text-slate-900 text-xs sm:text-sm">
                      High School (10th)
                    </h4>
                    <p className="text-slate-500 text-[11px] mt-0.5">
                      Moti Singh Inter College, Saray Bhikhari, Pratapgarh
                    </p>
                    <span className="inline-block bg-slate-100 text-slate-600 text-[10px] font-medium px-2 py-0.5 rounded-md mt-1">
                      Percentage: 82%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. WORK EXPERIENCE & TECHNICAL SKILLS SECTION */}
        <section
          id="experience"
          className="py-16 sm:py-20 bg-slate-50/50 border-t border-slate-200/60"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-6 space-y-6">
                <div>
                  <div className="flex items-center gap-2 text-red-500 text-xs font-bold uppercase tracking-wider mb-2">
                    <span className="w-5 h-0.5 bg-red-500 inline-block"></span>
                    WORK EXPERIENCE
                  </div>
                  <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                    My Professional Journey
                  </h2>
                </div>

                <div className="relative pl-6 space-y-6 before:absolute before:left-1.5 before:top-6 before:bottom-6 before:w-0.5 before:bg-slate-200">
                  <div className="relative">
                    <span className="absolute -left-[1.85rem] top-6 w-3 h-3 rounded-full bg-red-500 ring-4 ring-red-100 z-10"></span>
                    <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs relative hover:border-blue-300 transition-all">
                      <div className="flex items-start justify-between gap-4 mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-red-500 to-orange-500 text-white flex items-center justify-center shrink-0 shadow-md shadow-red-500/20">
                            <i className="fa-brands fa-laravel text-xl"></i>
                          </div>
                          <div>
                            <h3 className="font-bold text-slate-900 text-base">
                              DigiCoders Pvt. Ltd.
                            </h3>
                            <p className="text-slate-800 text-xs font-bold mt-0.5">
                              Full Stack PHP Developer
                            </p>
                          </div>
                        </div>
                        <span className="bg-blue-50 text-blue-600 text-xs font-bold px-3 py-1 rounded-full border border-blue-100">
                          1.5 Years
                        </span>
                      </div>
                      <ul className="space-y-2 text-slate-600 text-xs leading-relaxed list-disc list-inside pt-1">
                        <li>
                          Built and maintained CRUD modules in PHP Laravel.
                        </li>
                        <li>Managed MySQL databases using phpMyAdmin.</li>
                        <li>
                          Applied OOP principles and built reusable components.
                        </li>
                        <li>Collaborated with team in agile environment.</li>
                        <li>
                          Delivered 10+ live client websites (corporate,
                          e-commerce, training).
                        </li>
                      </ul>
                    </div>
                  </div>

                  <div className="relative">
                    <span className="absolute -left-[1.85rem] top-6 w-3 h-3 rounded-full bg-slate-700 ring-4 ring-slate-100 z-10"></span>
                    <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs relative hover:border-blue-300 transition-all">
                      <div className="flex items-start justify-between gap-4 mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-red-500 to-orange-500 text-white flex items-center justify-center shrink-0 shadow-md shadow-red-500/20">
                            <i className="fa-brands fa-laravel text-xl"></i>
                          </div>
                          <div>
                            <h3 className="font-bold text-slate-900 text-base">
                              DigiCoders Pvt. Ltd.
                            </h3>
                            <p className="text-slate-800 text-xs font-bold mt-0.5">
                              Web Development Intern
                            </p>
                          </div>
                        </div>
                        <span className="bg-blue-50 text-blue-600 text-xs font-bold px-3 py-1 rounded-full border border-blue-100">
                          6 Months
                        </span>
                      </div>
                      <ul className="space-y-2 text-slate-600 text-xs leading-relaxed list-disc list-inside pt-1">
                        <li>Assisted in Laravel module development.</li>
                        <li>
                          Learned database design, query optimization and
                          debugging.
                        </li>
                        <li>Supported live client website builds.</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              <div id="skills" className="lg:col-span-6 space-y-6">
                <div>
                  <div className="flex items-center gap-2 text-red-500 text-xs font-bold uppercase tracking-wider mb-2">
                    <span className="w-5 h-0.5 bg-red-500 inline-block"></span>
                    TECHNICAL SKILLS
                  </div>
                  <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                    Technical Skills
                  </h2>
                </div>

                <div className="bg-white p-6 sm:p-7 rounded-2xl border border-slate-200/80 shadow-2xs space-y-5">
                  {[
                    {
                      label: 'Backend',
                      icon: 'fa-code',
                      iconBg: 'bg-emerald-100 text-emerald-600',
                      pillClass:
                        'bg-red-50 text-red-600 border-red-100/80',
                      items: [
                        'PHP',
                        'Laravel',
                        'Next.js',
                        'OOP',
                        'REST API',
                        'MVC',
                      ],
                    },
                    {
                      label: 'Database',
                      icon: 'fa-database',
                      iconBg: 'bg-sky-100 text-sky-600',
                      pillClass:
                        'bg-sky-50 text-sky-600 border-sky-100/80',
                      items: [
                        'MySQL',
                        'MongoDB',
                        'phpMyAdmin',
                        'Eloquent ORM',
                        'Database Design',
                      ],
                    },
                    {
                      label: 'Frontend',
                      icon: 'fa-laptop-code',
                      iconBg: 'bg-emerald-100 text-emerald-600',
                      pillClass:
                        'bg-emerald-50 text-emerald-600 border-emerald-100/80',
                      items: [
                        'HTML5',
                        'CSS3',
                        'Tailwind CSS',
                        'Bootstrap',
                        'JavaScript',
                        'React',
                      ],
                    },
                    {
                      label: 'Tools & Platforms',
                      icon: 'fa-toolbox',
                      iconBg: 'bg-purple-100 text-purple-600',
                      pillClass:
                        'bg-purple-50 text-purple-600 border-purple-100/80',
                      items: ['Git', 'GitHub', 'VS Code', 'XAMPP', 'MS Office'],
                    },
                  ].map((group) => (
                    <div key={group.label}>
                      <div className="flex items-center gap-2.5 mb-2.5">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs ${group.iconBg}`}
                        >
                          <i className={`fa-solid ${group.icon}`}></i>
                        </div>
                        <span className="font-bold text-slate-900 text-sm">
                          {group.label}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {group.items.map((skill) => (
                          <span
                            key={skill}
                            className={`text-xs font-medium px-3.5 py-1.5 rounded-full border ${group.pillClass}`}
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. FEATURED PROJECTS SECTION (DYNAMIC FROM MONGODB) */}
        <section
          id="projects"
          className="py-20 bg-white border-t border-slate-200/60"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
              <div>
                <div className="flex items-center gap-2 text-red-500 text-xs font-bold uppercase tracking-wider mb-2">
                  <span className="w-5 h-0.5 bg-red-500 inline-block"></span>
                  FEATURED PROJECTS
                </div>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                  My Real-World Projects
                </h2>
              </div>

              <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 text-xs font-bold px-4 py-2 rounded-xl border border-blue-100">
                <i className="fa-solid fa-circle-check text-emerald-500"></i>
                Click Any Project for Live Demo
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {projects.map((p) => (
                <div
                  key={p._id}
                  className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-2xs hover:shadow-xl hover:border-blue-300 transition-all duration-300 group flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-video bg-slate-900 overflow-hidden">
                      <img
                        src={p.image}
                        alt={p.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <a
                          href={p.liveUrl || '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 py-2 rounded-xl shadow-lg flex items-center gap-1.5 transition"
                        >
                          Visit Live Site{' '}
                          <i className="fa-solid fa-arrow-up-right-from-square text-[10px]"></i>
                        </a>
                      </div>
                      <span className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm text-slate-800 text-[10px] font-bold px-2.5 py-1 rounded-lg border border-slate-200/80 shadow-2xs">
                        {p.category}
                      </span>
                    </div>
                    <div className="p-5 space-y-3">
                      <h3 className="font-bold text-slate-900 text-base group-hover:text-blue-600 transition-colors">
                        <a
                          href={p.liveUrl || '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:underline flex items-center justify-between gap-2"
                        >
                          <span>{p.title}</span>
                          <i className="fa-solid fa-arrow-up-right-from-square text-slate-400 text-xs shrink-0"></i>
                        </a>
                      </h3>
                      <ul className="space-y-1.5 text-slate-600 text-xs leading-relaxed list-disc list-inside">
                        {p.description
                          .split('\n')
                          .map((line) => line.trim())
                          .filter(Boolean)
                          .map((line, idx) => (
                            <li key={idx}>{line}</li>
                          ))}
                      </ul>
                      {p.tags && p.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {p.tags.map((tag) => (
                            <span
                              key={tag}
                              className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="px-5 pb-5 pt-3 flex items-center justify-between border-t border-slate-100">
                    <span className="text-[11px] font-mono text-slate-400 truncate max-w-[160px]">
                      {p.liveUrl && p.liveUrl !== '#'
                        ? p.liveUrl.replace(/^https?:\/\//, '')
                        : 'Live Project'}
                    </span>
                    <a
                      href={p.liveUrl || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 bg-blue-50 hover:bg-blue-600 text-blue-600 hover:text-white font-bold text-xs px-3.5 py-1.5 rounded-xl transition-all shadow-2xs"
                    >
                      Live Demo{' '}
                      <i className="fa-solid fa-arrow-up-right-from-square text-[10px]"></i>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. CONTACT & CTA SECTION */}
        <section
          id="contact"
          className="relative bg-[#091124] text-white py-16 lg:py-24 overflow-hidden border-t border-slate-800"
        >
          <div className="absolute inset-y-0 left-0 w-full lg:w-3/5 overflow-hidden pointer-events-none">
            <img
              src="/images/contact_bg.jpg"
              alt="Background"
              className="w-full h-full object-cover object-left opacity-45"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#091124]/30 via-[#091124]/80 to-[#091124]"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-[#091124] via-transparent to-[#091124]/60"></div>
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <div className="lg:col-span-4 space-y-4">
                <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
                  Let&apos;s Build Something
                  <br />
                  Together
                </h2>
                <p className="text-slate-400 text-xs sm:text-sm leading-relaxed max-w-sm">
                  Have a project, job opportunity or collaboration in mind?
                  Let&apos;s talk.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEnquiryStatus(null);
                      setEnquiryModalOpen(true);
                    }}
                    className="inline-flex items-center gap-2.5 bg-[#ff3b30] hover:bg-red-600 text-white font-bold text-xs px-6 py-3.5 rounded-xl shadow-lg shadow-red-500/25 transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 cursor-pointer"
                  >
                    Get In Touch{' '}
                    <i className="fa-solid fa-arrow-right text-[11px]"></i>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-4 space-y-6 lg:border-l lg:border-slate-800/80 lg:pl-10">
                <div className="flex items-start gap-4 group">
                  <div className="w-10 h-10 rounded-xl bg-slate-800/90 border border-slate-700/60 flex items-center justify-center text-white shrink-0 text-sm group-hover:border-red-500/50 group-hover:text-red-400 transition-colors">
                    <i className="fa-regular fa-envelope"></i>
                  </div>
                  <div className="min-w-0">
                    <a
                      href={`mailto:${profile.email}`}
                      className="font-bold text-white text-xs sm:text-sm hover:text-red-400 transition block truncate"
                    >
                      {profile.email}
                    </a>
                    <span className="text-[11px] text-slate-400 font-medium">
                      Drop me an email
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-4 group">
                  <div className="w-10 h-10 rounded-xl bg-slate-800/90 border border-slate-700/60 flex items-center justify-center text-white shrink-0 text-sm group-hover:border-red-500/50 group-hover:text-red-400 transition-colors">
                    <i className="fa-solid fa-phone"></i>
                  </div>
                  <div>
                    <a
                      href={`tel:${profile.phone}`}
                      className="font-bold text-white text-xs sm:text-sm hover:text-red-400 transition block"
                    >
                      {profile.phone}
                    </a>
                    <span className="text-[11px] text-slate-400 font-medium">
                      Call me anytime
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-4 group">
                  <div className="w-10 h-10 rounded-xl bg-slate-800/90 border border-slate-700/60 flex items-center justify-center text-white shrink-0 text-sm group-hover:border-red-500/50 group-hover:text-red-400 transition-colors">
                    <i className="fa-brands fa-linkedin-in"></i>
                  </div>
                  <div className="min-w-0">
                    <a
                      href={profile.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-white text-xs sm:text-sm hover:text-red-400 transition block truncate"
                    >
                      {profile.linkedin.replace(/^https?:\/\//, '')}
                    </a>
                    <span className="text-[11px] text-slate-400 font-medium">
                      Connect on LinkedIn
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-4 group">
                  <div className="w-10 h-10 rounded-xl bg-slate-800/90 border border-slate-700/60 flex items-center justify-center text-white shrink-0 text-sm group-hover:border-red-500/50 group-hover:text-red-400 transition-colors">
                    <i className="fa-brands fa-github"></i>
                  </div>
                  <div className="min-w-0">
                    <a
                      href={profile.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-white text-xs sm:text-sm hover:text-red-400 transition block truncate"
                    >
                      {profile.github.replace(/^https?:\/\//, '')}
                    </a>
                    <span className="text-[11px] text-slate-400 font-medium">
                      View my GitHub
                    </span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-4">
                <div className="bg-[#11192e]/90 backdrop-blur-md p-6 sm:p-7 rounded-2xl border border-slate-800/90 shadow-2xl space-y-4">
                  {contactStatus && (
                    <div
                      className={`px-3.5 py-2.5 rounded-xl text-xs font-medium ${
                        contactStatus.type === 'success'
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                          : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                      }`}
                    >
                      {contactStatus.text}
                    </div>
                  )}
                  <form onSubmit={handleContactSubmit} className="space-y-3.5">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                          Name
                        </label>
                        <input
                          type="text"
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          placeholder="Your name"
                          required
                          className="w-full text-xs px-3.5 py-2.5 bg-[#18233c] border border-slate-700/60 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                          Mobile
                        </label>
                        <input
                          type="tel"
                          inputMode="numeric"
                          maxLength={10}
                          pattern="[6-9][0-9]{9}"
                          value={contactPhone}
                          onChange={(e) => {
                            const digits = e.target.value
                              .replace(/\D/g, '')
                              .slice(0, 10);
                            setContactPhone(digits);
                          }}
                          placeholder="10-digit mobile (6-9)"
                          title="Enter 10 digit mobile number starting with 6, 7, 8, or 9"
                          required
                          className="w-full text-xs px-3.5 py-2.5 bg-[#18233c] border border-slate-700/60 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                        Subject
                      </label>
                      <select
                        value={contactSubject}
                        onChange={(e) => setContactSubject(e.target.value)}
                        className="w-full text-xs px-3.5 py-2.5 bg-[#18233c] border border-slate-700/60 rounded-xl text-slate-300 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition"
                      >
                        <option value="">Select subject</option>
                        <option value="Project Inquiry">Project Inquiry</option>
                        <option value="Job Opportunity">Job Opportunity</option>
                        <option value="General Query">General Query</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                        Message
                      </label>
                      <textarea
                        rows={3}
                        value={contactMessage}
                        onChange={(e) => setContactMessage(e.target.value)}
                        placeholder="Your message"
                        required
                        className="w-full text-xs px-3.5 py-2.5 bg-[#18233c] border border-slate-700/60 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition resize-none"
                      ></textarea>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full bg-[#ff3b30] hover:bg-red-600 disabled:opacity-60 text-white font-bold text-xs py-3 rounded-xl shadow-lg shadow-red-500/20 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                      <i className="fa-solid fa-arrow-right text-[10px]"></i>
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 7. FOOTER BAR */}
      <footer className="bg-[#050b17] border-t border-slate-800/80 text-slate-400 text-xs py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img
                src="/images/logo.png"
                alt={`${profile.name} Logo`}
                className="w-9 h-9 object-contain rounded-full bg-white/10 p-0.5"
              />
              <div>
                <span className="font-extrabold text-white text-sm uppercase tracking-wider block">
                  {profile.name}
                </span>
                <span className="text-[10px] text-slate-400 font-medium">
                  {profile.role}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 text-slate-400 text-xs">
              <div className="flex items-center gap-2.5 text-sm">
                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-lg bg-slate-800/80 hover:bg-blue-600 hover:text-white flex items-center justify-center transition-all duration-200"
                  title="LinkedIn"
                >
                  <i className="fa-brands fa-linkedin-in text-xs"></i>
                </a>
                <a
                  href={profile.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-lg bg-slate-800/80 hover:bg-slate-700 hover:text-white flex items-center justify-center transition-all duration-200"
                  title="GitHub"
                >
                  <i className="fa-brands fa-github text-xs"></i>
                </a>
                <a
                  href={`mailto:${profile.email}`}
                  className="w-8 h-8 rounded-lg bg-slate-800/80 hover:bg-red-500 hover:text-white flex items-center justify-center transition-all duration-200"
                  title="Email"
                >
                  <i className="fa-regular fa-envelope text-xs"></i>
                </a>
              </div>
              <span>
                &copy; {new Date().getFullYear()} {profile.name}. All Rights
                Reserved.
              </span>
            </div>
          </div>
        </div>
      </footer>

      {/* FLOATING WHATSAPP BUTTON (BOTTOM LEFT) */}
      <a
        href="https://wa.me/917705839870?text=Hi%20Saurabh%2C%20I%20visited%20your%20portfolio%20and%20would%20like%20to%20connect."
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed bottom-5 left-5 z-50 group flex items-center gap-2.5 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white p-3.5 sm:px-4 sm:py-3 rounded-full shadow-2xl shadow-emerald-600/40 border border-white/25 transition-all duration-300 hover:scale-105"
      >
        <span className="relative flex items-center justify-center">
          <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-50 animate-ping"></span>
          <i className="fa-brands fa-whatsapp text-xl relative"></i>
        </span>
       
      </a>

      {/* FLOATING BACK TO TOP BUTTON (BOTTOM RIGHT) */}
      {showBackToTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Back to Top"
          className="fixed bottom-5 right-5 z-50 group w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 hover:from-blue-500 hover:to-indigo-600 text-white shadow-2xl shadow-blue-600/40 border border-white/25 backdrop-blur-md flex items-center justify-center transition-all duration-300 hover:-translate-y-1 hover:scale-105 cursor-pointer"
        >
          <i className="fa-solid fa-arrow-up text-sm group-hover:-translate-y-0.5 transition-transform"></i>
        </button>
      )}

      {/* ULTRA-PREMIUM RESUME PREVIEW POPUP MODAL */}
      {resumeModalOpen && (
        <div
          onClick={() => setResumeModalOpen(false)}
          className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-6 bg-slate-950/75 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-[0_25px_70px_-10px_rgba(15,23,42,0.55)] border border-white/60 w-full max-w-4xl overflow-hidden flex flex-col"
          >
            <div className="px-5 sm:px-7 py-4 bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white flex flex-wrap items-center justify-between gap-3 border-b border-white/10">
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
                  <i className="fa-solid fa-file-pdf text-base"></i>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-extrabold text-sm sm:text-base leading-tight">
                      {profile.name} — Resume
                    </h3>
                    <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                      PDF Ready
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300 mt-0.5">
                    {resumeFilename}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <a
                  href="/resume.pdf"
                  download={resumeFilename}
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-lg shadow-blue-600/30 transition"
                >
                  <i className="fa-solid fa-download"></i> Download Resume
                </a>
                <button
                  type="button"
                  onClick={() => setResumeModalOpen(false)}
                  className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 hover:text-white flex items-center justify-center transition cursor-pointer"
                  aria-label="Close Resume Preview"
                >
                  <i className="fa-solid fa-xmark"></i>
                </button>
              </div>
            </div>
            <div className="p-3 sm:p-5 bg-gradient-to-b from-slate-100 to-slate-200/70">
              <iframe
                src="/resume.pdf#toolbar=1"
                title="Resume Preview"
                className="w-full h-[65vh] sm:h-[75vh] rounded-2xl border border-slate-200/90 shadow-inner bg-white"
              />
            </div>
          </div>
        </div>
      )}

      {/* ULTRA-PREMIUM ENQUIRY MODAL */}
      {enquiryModalOpen && (
        <div
          onClick={() => setEnquiryModalOpen(false)}
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-[0_25px_70px_-10px_rgba(37,99,235,0.35)] border border-white/80 w-full max-w-md overflow-hidden"
          >
            <div className="relative bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-800 p-6 sm:p-7 text-white overflow-hidden">
              <div className="absolute -top-12 -right-12 w-36 h-36 rounded-full bg-blue-400/20 blur-2xl pointer-events-none"></div>
              <button
                type="button"
                onClick={() => setEnquiryModalOpen(false)}
                className="absolute top-4 right-4 w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition cursor-pointer"
                aria-label="Close Enquiry Modal"
              >
                <i className="fa-solid fa-xmark text-sm"></i>
              </button>
              <div className="relative z-10 flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-lg shadow-lg shadow-blue-500/30">
                  <i className="fa-solid fa-paper-plane"></i>
                </div>
                <div>
                  <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-cyan-300">
                    Fast Response
                  </span>
                  <h3 className="text-xl font-extrabold leading-tight">
                    Quick Enquiry
                  </h3>
                  <p className="text-xs text-blue-100/90 mt-0.5">
                    Share your details &amp; I&apos;ll connect with you shortly.
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleEnquirySubmit} className="p-6 sm:p-7 space-y-4">
              {enquiryStatus && (
                <div
                  className={`px-4 py-3 rounded-2xl text-xs font-semibold flex items-center gap-2.5 ${
                    enquiryStatus.type === 'success'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-rose-50 text-rose-700 border border-rose-200'
                  }`}
                >
                  <i
                    className={`fa-solid ${
                      enquiryStatus.type === 'success'
                        ? 'fa-circle-check text-emerald-500 text-sm'
                        : 'fa-circle-exclamation text-rose-500 text-sm'
                    }`}
                  ></i>
                  <span>{enquiryStatus.text}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                    <i className="fa-regular fa-user text-xs"></i>
                  </span>
                  <input
                    type="text"
                    required
                    value={enquiryName}
                    onChange={(e) => setEnquiryName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full rounded-2xl bg-slate-50/80 border border-slate-200 pl-10 pr-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Mobile Number <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-blue-600 text-xs font-extrabold">
                    +91
                  </span>
                  <input
                    type="tel"
                    required
                    inputMode="numeric"
                    maxLength={10}
                    pattern="[6-9][0-9]{9}"
                    value={enquiryPhone}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                      setEnquiryPhone(digits);
                    }}
                    placeholder="10-digit number (starts with 6-9)"
                    title="Enter 10 digit mobile number starting with 6, 7, 8, or 9"
                    className="w-full rounded-2xl bg-slate-50/80 border border-slate-200 pl-11 pr-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition"
                  />
                </div>
                <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
                  <i className="fa-solid fa-shield-check text-emerald-500 text-[10px]"></i>
                  10 digits starting with 6, 7, 8, or 9
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Message{' '}
                  <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <textarea
                  rows={3}
                  value={enquiryMessage}
                  onChange={(e) => setEnquiryMessage(e.target.value)}
                  placeholder="Tell me about your project or query..."
                  className="w-full rounded-2xl bg-slate-50/80 border border-slate-200 px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition resize-none"
                />
              </div>

              <div className="flex items-center justify-between gap-3 pt-2">
                <a
                  href="tel:+917705839870"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-blue-600 transition"
                >
                  <i className="fa-solid fa-phone text-emerald-500"></i>
                  Call Directly
                </a>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setEnquiryModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={enquirySubmitting}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-60 text-white text-xs font-bold shadow-lg shadow-blue-600/30 transition cursor-pointer"
                  >
                    <span>
                      {enquirySubmitting ? 'Submitting...' : 'Submit Enquiry'}
                    </span>
                    <i className="fa-solid fa-arrow-right text-[10px]"></i>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
