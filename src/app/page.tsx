"use client";
import React, { useState, useMemo, useEffect } from 'react';
import { Search, MapPin, Briefcase, Filter, TrendingUp, Users, LogIn, ChevronDown, Clock, Menu, X, ArrowRight, BookOpen, BarChart, CircleUserRound, LayoutGrid, Award, Lightbulb, Zap, Rocket, Star, DollarSign, PenTool, Globe, TrendingUp as TrendingUpIcon, Settings, Code } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// Mock current date for consistent "posted ago" times
const now = new Date();

// Mock data for the new Job Statistics page
const statsData = [
  { name: 'Jan', 'Tech Jobs': 4000, 'Creative Jobs': 2400 },
  { name: 'Feb', 'Tech Jobs': 3000, 'Creative Jobs': 1398 },
  { name: 'Mar', 'Tech Jobs': 2000, 'Creative Jobs': 9800 },
  { name: 'Apr', 'Tech Jobs': 2780, 'Creative Jobs': 3908 },
  { name: 'May', 'Tech Jobs': 1890, 'Creative Jobs': 4800 },
  { name: 'Jun', 'Tech Jobs': 2390, 'Creative Jobs': 3800 },
  { name: 'Jul', 'Tech Jobs': 3490, 'Creative Jobs': 4300 },
];

export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [showLoginDialog, setShowLoginDialog] = useState(false);
  const [currentPage, setCurrentPage] = useState<'home' | 'statistics' | 'careerAdvice' | 'apply'>('home');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [applyPageJobId, setApplyPageJobId] = useState<number | null>(null);
  const [filters, setFilters] = useState({
    jobType: [] as string[],
    location: [] as string[],
    experience: [] as string[],
    postedDay: [] as string[],
  });

  const [openFilters, setOpenFilters] = useState({
    jobType: true,
    location: true,
    experience: true,
    postedDay: true,
  });

  // Pagination State
  const [page, setPage] = useState(1);
  const jobsPerPage = 10;

  // Mock jobs with timestamps - I've added more mock jobs to demonstrate pagination.
  const allJobs = useMemo(() => {
    const jobs = [];
    const jobTitles = ['Senior Software Engineer', 'Product Manager', 'UX Designer', 'Data Scientist', 'Marketing Specialist', 'Frontend Developer', 'Backend Developer', 'DevOps Engineer', 'Cloud Architect', 'Graphic Designer', 'Content Writer', 'Accountant'];
    const companies = ['Tech Innovators Inc.', 'Global Solutions', 'Creative Co.', 'Data Insights Corp.', 'Brand Builders', 'Web Wizards', 'Code Masters', 'Cloud Services', 'Design Studio', 'Content Hub', 'Finance Pro'];
    const locations = ['San Francisco, CA', 'New York, NY', 'Remote', 'Boston, MA', 'Chicago, IL', 'Seattle, WA', 'Austin, TX', 'London, UK'];
    const types = ['Full-time', 'Part-time', 'Contract'];
    const experiences = ['Junior', 'Mid-level', 'Senior'];

    for (let i = 1; i <= 30; i++) {
      const randomJob = {
        id: i,
        title: jobTitles[Math.floor(Math.random() * jobTitles.length)],
        company: companies[Math.floor(Math.random() * companies.length)],
        companyInitial: companies[Math.floor(Math.random() * companies.length)].split(' ').map(n => n[0]).join(''),
        location: locations[Math.floor(Math.random() * locations.length)],
        type: types[Math.floor(Math.random() * types.length)],
        experience: experiences[Math.floor(Math.random() * experiences.length)],
        postedAt: new Date(now.getTime() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000),
        description: `This is a job description for the ${jobTitles[i % jobTitles.length]} position at ${companies[i % companies.length]}.`
      };
      jobs.push(randomJob);
    }
    return jobs;
  }, [now]);

  // Format "posted ago" time
  const formatPostedTime = (date: Date) => {
    const diffMs = now.getTime() - date.getTime();
    const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHrs / 24);

    if (diffHrs < 1) return 'Just now';
    if (diffHrs < 24) return `${diffHrs}h ago`;
    return `${diffDays}d ago`;
  };

  const filteredJobs = useMemo(() => {
    return allJobs.filter(job => {
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        job.title.toLowerCase().includes(query) ||
        job.company.toLowerCase().includes(query) ||
        job.location.toLowerCase().includes(query) ||
        job.description.toLowerCase().includes(query);

      const matchesFilters =
        (filters.jobType.length === 0 || filters.jobType.includes(job.type)) &&
        (filters.location.length === 0 || filters.location.includes(job.location)) &&
        (filters.experience.length === 0 || filters.experience.includes(job.experience)) &&
        (filters.postedDay.length === 0 ||
          (filters.postedDay.includes('Today') && formatPostedTime(job.postedAt) === 'Just now') ||
          (filters.postedDay.includes('Last 7 days') && formatPostedTime(job.postedAt).includes('h ago')) ||
          (filters.postedDay.includes('Last 30 days') && (!formatPostedTime(job.postedAt).includes('d ago') || parseInt(formatPostedTime(job.postedAt)) <= 30))
        );

      return matchesSearch && matchesFilters;
    });
  }, [allJobs, searchQuery, filters]);

  const handleFilterChange = (category: keyof typeof filters, value: string) => {
    setFilters(prev => {
      const current = prev[category];
      return {
        ...prev,
        [category]: current.includes(value)
          ? current.filter(v => v !== value)
          : [...current, value]
      };
    });
    setPage(1); // Reset to first page on filter change
  };

  const handleClearFilters = () => {
    setFilters({
      jobType: [],
      location: [],
      experience: [],
      postedDay: [],
    });
    setPage(1); // Reset to first page on clear
  };

  const toggleFilter = (category: keyof typeof openFilters) => {
    setOpenFilters(prev => ({ ...prev, [category]: !prev[category] }));
  };

  const handleApplyNowClick = (jobId: number) => {
    setApplyPageJobId(jobId);
    setCurrentPage('apply');
  };

  // Pagination logic
  const indexOfLastJob = page * jobsPerPage;
  const indexOfFirstJob = indexOfLastJob - jobsPerPage;
  const currentJobs = filteredJobs.slice(indexOfFirstJob, indexOfLastJob);
  const totalPages = Math.ceil(filteredJobs.length / jobsPerPage);

  const paginate = (pageNumber: number) => setPage(pageNumber);

  // Static, colorful icons and emojis for the hero section
  const HeroAssets = () => {
    const icons = [
      { Icon: Briefcase, color: 'text-violet-500', size: 32, top: '20%', left: '10%' },
      { Icon: MapPin, color: 'text-emerald-500', size: 48, top: '50%', left: '25%' },
      { Icon: Users, color: 'text-rose-500', size: 40, top: '70%', left: '5%' },
      { Icon: BarChart, color: 'text-cyan-500', size: 36, top: '15%', right: '15%' },
      { Icon: BookOpen, color: 'text-pink-500', size: 52, top: '60%', right: '10%' },
      { Icon: LayoutGrid, color: 'text-purple-500', size: 44, top: '80%', right: '30%' },
      { Icon: Award, color: 'text-amber-500', size: 38, bottom: '10%', left: '20%' },
      { Icon: Lightbulb, color: 'text-indigo-500', size: 46, bottom: '20%', right: '5%' },
      { Icon: Zap, color: 'text-red-500', size: 50, top: '30%', right: '5%' },
      { Icon: Rocket, color: 'text-orange-500', size: 32, bottom: '40%', left: '50%' },
    ];
    const emojis = [
      { emoji: '✨', size: 'text-2xl', top: '10%', left: '40%' },
      { emoji: '💼', size: 'text-4xl', top: '5%', left: '70%' },
      { emoji: '🚀', size: 'text-5xl', top: '45%', right: '40%' },
      { emoji: '🤝', size: 'text-3xl', bottom: '5%', right: '5%' },
      { emoji: '🎯', size: 'text-4xl', bottom: '30%', left: '15%' },
      { emoji: '�', size: 'text-3xl', top: '75%', right: '20%' },
      { emoji: '💡', size: 'text-5xl', top: '25%', left: '60%' },
      { emoji: '🌟', size: 'text-2xl', bottom: '15%', left: '70%' },
      { emoji: '🔑', size: 'text-4xl', top: '55%', left: '5%' },
      { emoji: '💻', size: 'text-3xl', bottom: '50%', right: '15%' },
    ];
    return (
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-30">
        <div className="absolute -top-10 -left-10 w-24 h-24 bg-violet-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
        <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-emerald-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-20 right-20 w-28 h-28 bg-rose-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
        {icons.map((item, i) => (
          <item.Icon key={i} size={item.size} className={`${item.color} absolute transition-transform duration-500 hover:scale-110`} style={{ top: item.top, left: item.left, right: item.right, bottom: item.bottom }} />
        ))}
        {emojis.map((item, i) => (
          <span key={`emoji-${i}`} className={`${item.size} absolute transition-transform duration-500 hover:scale-125`} style={{ top: item.top, left: item.left, right: item.right, bottom: item.bottom }}>{item.emoji}</span>
        ))}
      </div>
    );
  };

  // Restored Quick Categories with Icons
  const QuickCategories = () => {
    const categories = [
      { name: 'Remote Jobs', icon: <Briefcase size={16} /> },
      { name: 'Full Time', icon: <Clock size={16} /> },
      { name: 'Part Time', icon: <Users size={16} /> },
      { name: 'Design', icon: <PenTool size={16} /> },
      { name: 'Development', icon: <Code size={16} /> },
    ];
    return (
      <div className="flex flex-wrap justify-center gap-3 mt-8 relative z-10">
        {categories.map((cat, i) => (
          <button
            key={i}
            className="flex items-center gap-2 px-4 py-2 bg-white rounded-full border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors"
          >
            {cat.icon}
            {cat.name}
          </button>
        ))}
      </div>
    );
  };

  // Application Form Component on its own page
  const ApplicationFormPage = ({ jobId, onClose }: { jobId: number; onClose: () => void }) => {
    const job = allJobs.find(j => j.id === jobId);
    const [submissionStatus, setSubmissionStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      setSubmissionStatus('submitting');
      console.log(`Submitting application for Job ID: ${jobId}`);

      // Simulate API call
      setTimeout(() => {
        setSubmissionStatus('success');
        console.log('Application submitted successfully.');
      }, 2000);
    };

    if (!job) {
      return (
        <div className="max-w-xl mx-auto p-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Job Not Found</h2>
          <button onClick={() => setCurrentPage('home')} className="px-6 py-3 bg-black text-white rounded-full font-semibold hover:bg-gray-800 transition">
            Back to Home
          </button>
        </div>
      );
    }

    return (
      <div className="max-w-2xl mx-auto p-6 lg:p-12">
        <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-200">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold">Apply for {job.title}</h1>
            <button onClick={() => setCurrentPage('home')} className="p-2 text-gray-500 hover:text-black">
              <X size={24} />
            </button>
          </div>
          <p className="text-gray-600 mb-6">You are applying for the **{job.title}** position at **{job.company}** located in **{job.location}**.</p>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">Full Name</label>
              <input
                type="text"
                id="name"
                required
                className="mt-1 w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email Address</label>
              <input
                type="email"
                id="email"
                required
                className="mt-1 w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>
            <div>
              <label htmlFor="resume" className="block text-sm font-medium text-gray-700">Upload Resume</label>
              <input
                type="file"
                id="resume"
                required
                className="mt-1 w-full text-gray-700 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-gray-200 hover:file:bg-gray-300"
              />
            </div>
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setCurrentPage('home')}
                className="flex-1 py-3 border border-gray-300 rounded-full text-gray-700 font-semibold hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submissionStatus === 'submitting'}
                className="flex-1 py-3 bg-black text-white rounded-full font-semibold hover:bg-gray-800 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submissionStatus === 'submitting' ? 'Submitting...' : 'Submit Application'}
              </button>
            </div>
            {submissionStatus === 'success' && (
              <div className="mt-4 text-center text-green-600 font-semibold">
                Your application has been submitted successfully! 🎉
              </div>
            )}
          </form>
        </div>
      </div>
    );
  };

  // Render Pages
  const renderContent = () => {
    switch (currentPage) {
      case 'statistics':
        return (
          <div className="max-w-7xl mx-auto p-6 lg:p-12">
            <div className="bg-gradient-to-br from-indigo-100 to-white rounded-3xl p-8 mb-12 shadow-xl">
              <h1 className="text-4xl font-bold mb-4 text-center text-gray-900">Job Market Insights</h1>
              <p className="text-lg text-gray-600 mb-8 text-center">Data-driven trends and statistics to help you navigate the job market.</p>
              <div className="grid md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 text-center">
                  <h2 className="text-xl font-semibold mb-2 text-violet-600">Remote Jobs</h2>
                  <p className="text-4xl font-bold">↑ 42%</p>
                  <p className="text-sm text-gray-500 mt-1">Growth since 2022</p>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 text-center">
                  <h2 className="text-xl font-semibold mb-2 text-emerald-600">Avg. Tech Salary</h2>
                  <p className="text-4xl font-bold">$110K</p>
                  <p className="text-sm text-gray-500 mt-1">For senior roles in top hubs</p>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 text-center">
                  <h2 className="text-xl font-semibold mb-2 text-rose-600">Top In-Demand Role</h2>
                  <p className="text-2xl font-bold mt-2">Data Scientist</p>
                  <p className="text-sm text-gray-500 mt-1">High demand across all sectors</p>
                </div>
              </div>
              <div className="mt-10 bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
                <h2 className="text-2xl font-bold mb-4">Job Postings Over Time</h2>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={statsData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="Tech Jobs" stroke="#8b5cf6" strokeWidth={2} activeDot={{ r: 8 }} />
                    <Line type="monotone" dataKey="Creative Jobs" stroke="#10b981" strokeWidth={2} activeDot={{ r: 8 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        );

      case 'careerAdvice':
        return (
          <div className="max-w-5xl mx-auto p-6 lg:p-12">
            <div className="bg-gradient-to-br from-fuchsia-100 to-white rounded-3xl p-8 mb-12 shadow-xl">
              <h1 className="text-4xl font-bold mb-4 text-center text-gray-900">Career Advice Hub</h1>
              <p className="text-lg text-gray-600 mb-8 text-center">Expert tips and articles to help you land your dream job and build a successful career.</p>
              <div className="space-y-6">
                {[
                  { t: 'Crafting the Perfect Resume', d: 'Learn how to create a resume that stands out to hiring managers.', icon: <BookOpen size={24} className="text-pink-600" /> },
                  { t: 'Mastering the Interview', d: 'Essential strategies for acing your next technical or behavioral interview.', icon: <Users size={24} className="text-sky-600" /> },
                  { t: 'Negotiating Your Salary', d: 'Proven tips for getting the compensation you deserve.', icon: <TrendingUp size={24} className="text-yellow-600" /> },
                ].map((advice, i) => (
                  <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 flex items-start gap-4 hover:shadow-md transition-all">
                    <div className="p-3 bg-gray-100 rounded-lg">{advice.icon}</div>
                    <div>
                      <h2 className="text-xl font-semibold mb-1">{advice.t}</h2>
                      <p className="text-gray-600">{advice.d}</p>
                      <a href="#" className="mt-3 inline-flex items-center gap-1 text-black font-medium text-sm group">
                        Read More <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'apply':
        return applyPageJobId !== null
          ? <ApplicationFormPage jobId={applyPageJobId} onClose={() => setCurrentPage('home')} />
          : null;

      case 'home':
      default:
        return (
          <>
            {/* Mobile Filter Button */}
            <div className="flex justify-center p-4 lg:hidden">
              <button
                onClick={() => setIsMobileFilterOpen(true)}
                className="w-full max-w-sm px-6 py-3 bg-black text-white rounded-full font-medium flex items-center justify-center gap-2 hover:bg-gray-800 transition shadow-lg"
              >
                <Filter size={18} /> Show Filters
              </button>
            </div>

            {/* Main content layout */}
            <div className="flex flex-col lg:flex-row gap-8 max-w-7xl mx-auto px-4 lg:px-0 mt-4">
              {/* Desktop Filters */}
              <div className="w-full lg:w-72 flex-shrink-0 hidden lg:block">
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm lg:sticky lg:top-24">
                  <h3 className="font-bold text-lg mb-4 flex items-center gap-2 text-black">
                    <Filter size={18} /> Filters
                  </h3>
                  <button onClick={handleClearFilters} className="text-sm text-gray-500 hover:underline mb-4">
                    Clear all filters
                  </button>
                  <div className="space-y-5">
                    {(['jobType', 'location', 'experience', 'postedDay'] as const).map(category => (
                      <div key={category}>
                        <button
                          onClick={() => toggleFilter(category)}
                          className="flex w-full items-center justify-between text-sm font-medium text-gray-700 hover:text-black"
                        >
                          {category === 'jobType' && 'Job Type'}
                          {category === 'location' && 'Location'}
                          {category === 'experience' && 'Experience'}
                          {category === 'postedDay' && 'Posted'}
                          <ChevronDown size={16} className={`transition-transform ${openFilters[category] ? 'rotate-180' : ''}`} />
                        </button>
                        <div className={`mt-2 space-y-1 overflow-hidden transition-all duration-300 ${openFilters[category] ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0'}`}>
                          {category === 'jobType' && ['Full-time', 'Part-time', 'Contract'].map(v => (
                            <label key={v} className="flex items-center gap-2 text-sm cursor-pointer">
                              <input type="checkbox" checked={filters[category].includes(v)} onChange={() => handleFilterChange(category, v)} className="rounded text-black focus:ring-black" />
                              {v}
                            </label>
                          ))}
                          {category === 'location' && ['San Francisco, CA', 'New York, NY', 'Remote', 'Boston, MA'].map(v => (
                            <label key={v} className="flex items-center gap-2 text-sm cursor-pointer">
                              <input type="checkbox" checked={filters[category].includes(v)} onChange={() => handleFilterChange(category, v)} className="rounded text-black focus:ring-black" />
                              {v}
                            </label>
                          ))}
                          {category === 'experience' && ['Junior', 'Mid-level', 'Senior'].map(v => (
                            <label key={v} className="flex items-center gap-2 text-sm cursor-pointer">
                              <input type="checkbox" checked={filters[category].includes(v)} onChange={() => handleFilterChange(category, v)} className="rounded text-black focus:ring-black" />
                              {v}
                            </label>
                          ))}
                          {category === 'postedDay' && ['Today', 'Last 7 days', 'Last 30 days'].map(v => (
                            <label key={v} className="flex items-center gap-2 text-sm cursor-pointer">
                              <input type="checkbox" checked={filters[category].includes(v)} onChange={() => handleFilterChange(category, v)} className="rounded text-black focus:ring-black" />
                              {v}
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Job Listings */}
              <div className="flex-1">
                <h2 className="text-2xl font-bold mb-6 text-black">Found {filteredJobs.length} jobs</h2>
                <div className="space-y-5">
                  {currentJobs.map(job => (
                    <div key={job.id} className="p-5 border border-gray-200 rounded-xl bg-white hover:shadow-md transition-all duration-300 group">
                      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          {/* Placeholder Company Initial */}
                          <div className="flex-shrink-0 w-12 h-12 flex items-center justify-center rounded-xl bg-gray-200 text-lg font-bold text-gray-800">
                            {job.companyInitial}
                          </div>
                          <div>
                            <h3 className="text-lg md:text-xl font-semibold text-gray-900 group-hover:text-black">{job.title}</h3>
                            <p className="text-sm font-medium text-gray-500">{job.company}</p>
                            <div className="flex flex-wrap gap-x-4 gap-y-2 mt-2 text-xs text-gray-600">
                              <span className="flex items-center gap-1"><MapPin size={12} /> {job.location}</span>
                              <span className="flex items-center gap-1"><Briefcase size={12} /> {job.type}</span>
                              <span className="flex items-center gap-1"><Award size={12} /> {job.experience}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex-shrink-0 flex flex-col items-start md:items-end gap-2 mt-3 md:mt-0">
                          <span className="inline-flex items-center gap-1 px-3 py-1 text-xs font-medium text-gray-600 bg-gray-100 rounded-full">
                            <Clock size={12} className="text-gray-500" /> {formatPostedTime(job.postedAt)}
                          </span>
                          <button
                            onClick={() => handleApplyNowClick(job.id)}
                            className="px-5 py-2 bg-black text-white rounded-full text-sm font-medium hover:bg-gray-800 transition"
                          >
                            Apply Now
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex justify-center mt-10 space-x-2">
                    <button
                      onClick={() => setPage(prev => Math.max(1, prev - 1))}
                      disabled={page === 1}
                      className="px-4 py-2 border border-gray-300 rounded-full text-gray-700 font-medium hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Previous
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => (
                      <button
                        key={i + 1}
                        onClick={() => paginate(i + 1)}
                        className={`px-4 py-2 rounded-full font-medium transition-colors ${page === i + 1 ? 'bg-black text-white' : 'bg-white text-gray-700 hover:bg-gray-100'}`}
                      >
                        {i + 1}
                      </button>
                    ))}
                    <button
                      onClick={() => setPage(prev => Math.min(totalPages, prev + 1))}
                      disabled={page === totalPages}
                      className="px-4 py-2 border border-gray-300 rounded-full text-gray-700 font-medium hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Next
                    </button>
                  </div>
                )}
              </div>
            </div>
          </>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
      <style jsx>{`
        @keyframes blob {
          0% {
            transform: scale(1) translate(0, 0);
          }
          33% {
            transform: scale(1.1) translate(30px, -50px);
          }
          66% {
            transform: scale(0.9) translate(-20px, 20px);
          }
          100% {
            transform: scale(1) translate(0, 0);
          }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <a href="#" className="font-bold text-2xl text-black">JobFinder</a>
          <div className="hidden lg:flex items-center gap-6">
            <button onClick={() => setCurrentPage('home')} className={`font-medium transition-colors ${currentPage === 'home' ? 'text-black' : 'text-gray-600 hover:text-black'}`}>Home</button>
            <button onClick={() => setCurrentPage('statistics')} className={`font-medium transition-colors ${currentPage === 'statistics' ? 'text-black' : 'text-gray-600 hover:text-black'}`}>Statistics</button>
            <button onClick={() => setCurrentPage('careerAdvice')} className={`font-medium transition-colors ${currentPage === 'careerAdvice' ? 'text-black' : 'text-gray-600 hover:text-black'}`}>Career Advice</button>
          </div>
          <button
            onClick={() => setShowLoginDialog(true)}
            className="px-5 py-2 bg-black text-white rounded-full font-medium text-sm hover:bg-gray-800"
          >
            Login
          </button>
        </div>
      </nav>

      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="lg:hidden fixed bottom-6 right-6 z-50 w-12 h-12 bg-black text-white rounded-full flex items-center justify-center shadow-lg"
      >
        {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Mobile Nav Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 bg-white z-40 pt-20 px-6">
          <div className="space-y-4">
            <button onClick={() => { setCurrentPage('home'); setIsMobileMenuOpen(false); }} className="block w-full text-left py-3 font-medium border-b border-gray-200">Home</button>
            <button onClick={() => { setCurrentPage('statistics'); setIsMobileMenuOpen(false); }} className="block w-full text-left py-3 font-medium border-b border-gray-200">Statistics</button>
            <button onClick={() => { setCurrentPage('careerAdvice'); setIsMobileMenuOpen(false); }} className="block w-full text-left py-3 font-medium border-b border-gray-200">Career Advice</button>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <header className="relative py-24 px-6 text-center overflow-hidden bg-gradient-to-r from-gray-100 to-white">
        <HeroAssets />
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold mb-6 leading-tight relative z-10 text-black">
          Find your next role <br />
          <span className="text-gray-600">in minutes.</span>
        </h1>
        <p className="text-lg text-gray-600 mb-10 max-w-2xl mx-auto relative z-10">
          A simple, fast, and beautiful job board built for real people.
        </p>

        {/* Search Bar */}
        <div className="max-w-2xl mx-auto bg-white rounded-full shadow-lg border border-gray-200 flex items-center px-2 sm:px-5 py-2 relative z-10">
          <Search size={20} className="text-gray-500 hidden sm:block" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Job title, company, or location"
            className="w-full px-2 sm:px-4 py-3 outline-none text-gray-800 text-base sm:text-lg rounded-full"
          />
          <button className="px-6 py-3 bg-black text-white rounded-full font-semibold hover:bg-gray-800 transition text-sm sm:text-base whitespace-nowrap">
            Search
          </button>
        </div>

        {/* Quick Categories */}
        <QuickCategories />
      </header>

      {/* Main Content */}
      <main className="pb-20">{renderContent()}</main>

      {/* Mobile Filter Modal (hidden on desktop) */}
      {isMobileFilterOpen && (
        <div className="lg:hidden fixed inset-0 bg-white z-50 p-6 flex flex-col">
          <div className="flex justify-between items-center pb-4 border-b border-gray-200">
            <h2 className="text-2xl font-bold">Filters</h2>
            <button onClick={() => setIsMobileFilterOpen(false)} className="p-2 text-gray-500 hover:text-black">
              <X size={24} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto mt-6">
            <button onClick={handleClearFilters} className="w-full text-sm text-center text-gray-500 hover:underline mb-6">
              Clear all filters
            </button>
            <div className="space-y-6">
              {(['jobType', 'location', 'experience', 'postedDay'] as const).map(category => (
                <div key={category}>
                  <button
                    onClick={() => toggleFilter(category)}
                    className="flex w-full items-center justify-between text-base font-semibold text-black"
                  >
                    {category === 'jobType' && 'Job Type'}
                    {category === 'location' && 'Location'}
                    {category === 'experience' && 'Experience'}
                    {category === 'postedDay' && 'Posted'}
                    <ChevronDown size={20} className={`transition-transform ${openFilters[category] ? 'rotate-180' : ''}`} />
                  </button>
                  <div className={`mt-2 space-y-2 overflow-hidden transition-all duration-300 ${openFilters[category] ? 'max-h-60 opacity-100' : 'max-h-0 opacity-0'}`}>
                    {category === 'jobType' && ['Full-time', 'Part-time', 'Contract'].map(v => (
                      <label key={v} className="flex items-center gap-2 text-base cursor-pointer">
                        <input type="checkbox" checked={filters[category].includes(v)} onChange={() => handleFilterChange(category, v)} className="rounded text-black focus:ring-black" />
                        {v}
                      </label>
                    ))}
                    {category === 'location' && ['San Francisco, CA', 'New York, NY', 'Remote', 'Boston, MA'].map(v => (
                      <label key={v} className="flex items-center gap-2 text-base cursor-pointer">
                        <input type="checkbox" checked={filters[category].includes(v)} onChange={() => handleFilterChange(category, v)} className="rounded text-black focus:ring-black" />
                        {v}
                      </label>
                    ))}
                    {category === 'experience' && ['Junior', 'Mid-level', 'Senior'].map(v => (
                      <label key={v} className="flex items-center gap-2 text-base cursor-pointer">
                        <input type="checkbox" checked={filters[category].includes(v)} onChange={() => handleFilterChange(category, v)} className="rounded text-black focus:ring-black" />
                        {v}
                      </label>
                    ))}
                    {category === 'postedDay' && ['Today', 'Last 7 days', 'Last 30 days'].map(v => (
                      <label key={v} className="flex items-center gap-2 text-base cursor-pointer">
                        <input type="checkbox" checked={filters[category].includes(v)} onChange={() => handleFilterChange(category, v)} className="rounded text-black focus:ring-black" />
                        {v}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-6 pt-4 border-t border-gray-200">
            <button
              onClick={() => setIsMobileFilterOpen(false)}
              className="w-full py-3 bg-black text-white rounded-full font-semibold hover:bg-gray-800 transition"
            >
              Show {filteredJobs.length} Jobs
            </button>
          </div>
        </div>
      )}

      {/* Login Modal */}
      {showLoginDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full">
            <h3 className="text-2xl font-bold mb-6 text-center">Admin Login</h3>
            <form className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                <input
                  type="text"
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <input
                  type="password"
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowLoginDialog(false)}
                  className="flex-1 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-black text-white rounded-lg hover:bg-gray-800"
                >
                  Login
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
