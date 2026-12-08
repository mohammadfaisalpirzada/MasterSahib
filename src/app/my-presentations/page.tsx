import type { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';

import { authOptions } from '@/lib/auth';
import { getDrivePresentations } from '@/lib/google-drive-presentations';
import PresentationLibrary from './PresentationLibrary';

export const metadata: Metadata = { title: 'My Presentations', robots: { index: false, follow: false } };

const OWNER_EMAIL = 'mohammadfaisalpirzada@gmail.com';
export const dynamic = 'force-dynamic';

export default async function MyPresentationsPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect('/auth/signin?callbackUrl=/my-presentations');
  if (session.user?.email?.toLowerCase() !== OWNER_EMAIL) redirect('/');
  const presentations = await getDrivePresentations();

  return (
    <main className="min-h-screen bg-[var(--ms-bg-main)] text-slate-900 dark:text-slate-100 transition-colors duration-300">
      <div className="border-b border-slate-800/40 bg-gradient-to-br from-[#0b1f3a] via-[#0f294a] to-[#13355e] px-4 py-9 text-white sm:px-8">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-300">The Master Sahib &middot; Workspace</p>
          <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">My Presentations</h1>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
        <PresentationLibrary presentations={presentations} driveConnected={Boolean((session as typeof session & { googleDriveAccessToken?: string }).googleDriveAccessToken)} />
      </div>
    </main>
  );
}
