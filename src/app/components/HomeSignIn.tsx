'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signIn, signOut, useSession } from 'next-auth/react';

export default function HomeSignIn() {
  const router = useRouter();
  const { data: session } = useSession();
  const [imgError, setImgError] = useState(false);

  const handleGoogleSignIn = () => {
    const hostname = typeof window !== 'undefined' ? window.location.hostname.toLowerCase() : '';
    const isGgssDomain =
      hostname === 'ggssnishtarroad.themastersahib.com' || hostname.startsWith('ggssnishtarroad.');

    if (isGgssDomain) {
      router.push('/auth/signin?callbackUrl=%2Fggss-nishtar-road');
      return;
    }

    const callbackUrl = typeof window !== 'undefined' ? window.location.origin + '/' : '/';
    void signIn('google', { callbackUrl }, { prompt: 'select_account' });
  };

  if (session) {
    const initial = (session.user?.name || session.user?.email || 'U').trim().charAt(0).toUpperCase();
    return (
      <div className="inline-flex min-h-[46px] items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-2 pr-3.5 shadow-sm dark:border-slate-700 dark:bg-slate-800/80">
        <div className="relative h-8 w-8 shrink-0">
          {session.user?.image && !imgError ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={session.user.image}
              alt={session.user.name || 'Signed in user'}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-8 w-8 rounded-full object-cover ring-2 ring-teal-500/70"
            />
          ) : (
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0f294a] text-xs font-bold text-white dark:bg-teal-600">
              {initial}
            </span>
          )}
          <span
            aria-hidden="true"
            className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-800"
          />
        </div>
        <span className="max-w-[140px] truncate text-xs font-semibold text-slate-800 dark:text-slate-100 sm:text-sm">
          {session.user?.name || 'Signed in'}
        </span>
        <button
          type="button"
          onClick={() => signOut()}
          className="ml-1 rounded-lg bg-slate-200/80 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600"
        >
          Sign out
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={handleGoogleSignIn}
      className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-teal-600 hover:text-teal-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-teal-400"
    >
      Sign in with Google
    </button>
  );
}
