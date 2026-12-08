import type { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { OWNER_EMAIL, getAllClientProjects } from '@/lib/projects-view';
import ClientProjectsDashboard from './ClientProjectsDashboard';

export const metadata: Metadata = {
  title: 'Client Projects Dashboard | Master Sahib',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

export default async function ClientProjectsPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect('/auth/signin?callbackUrl=/client-projects');
  }

  if (session.user?.email?.toLowerCase() !== OWNER_EMAIL) {
    redirect('/');
  }

  const projectsRecord = getAllClientProjects();
  const projects = Object.values(projectsRecord);

  return (
    <main className="min-h-screen bg-[var(--ms-bg-main)] text-slate-900 dark:text-slate-100 transition-colors duration-300">
      <div className="border-b border-slate-800/40 bg-gradient-to-br from-[#0b1f3a] via-[#0f294a] to-[#13355e] px-4 py-9 text-white sm:px-8">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-300">The Master Sahib &middot; Owner Workspace</p>
          <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">Client Projects Space</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-200">
            Sync, manage access keys, and share watermarked deliverable previews with clients before final handover.
          </p>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
        <ClientProjectsDashboard initialProjects={projects} />
      </div>
    </main>
  );
}
