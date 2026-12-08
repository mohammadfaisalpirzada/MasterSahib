"use client";

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { signIn, signOut, useSession } from 'next-auth/react';
import { HiChevronDown, HiOutlineMenuAlt3, HiOutlineMoon, HiOutlineSun, HiOutlineX } from 'react-icons/hi';

import { educationalResourceNavLinks } from '@/app/lib/educationalResources';
import { govtFormNavLinks } from '@/app/lib/govtForms';
import storeData from '@/data/store-data.json';
import { getCurrentTheme } from '@/lib/theme';

type NavItem = {
  label: string;
  href: string;
  desktopLabel?: string;
  badgeCount?: number;
  children?: Array<{
    label: string;
    href: string;
    description: string;
  }>;
};

const navItems: NavItem[] = [
  { label: 'Home', href: '/' },
  {
    label: 'TM Store',
    desktopLabel: 'TM Store',
    href: '/the-master-store',
    badgeCount: (storeData?.items?.length ?? 5) + 1,
  },
  {
    label: 'STBB Notes',
    desktopLabel: 'STBB Notes',
    href: '/class_notes',
  },
  {
    label: 'Master Blogs',
    desktopLabel: 'Blogs',
    href: '/master_blogs',
  },
  { label: 'Courses', href: '/courses/ai-for-all' },
  { label: 'GGSS Nishtar Road', href: '/ggss-nishtar-road' },
  {
    label: 'Educational Resources',
    desktopLabel: 'Edu Resources',
    href: '/educational-resources',
    children: educationalResourceNavLinks,
  },
  {
    label: 'Govt Educational Forms',
    desktopLabel: 'Govt Forms',
    href: '/govt-forms',
    children: govtFormNavLinks,
  },
  { label: 'Contact', href: '/contact' },
];

const secondaryNavItem = { label: 'Portfolio', href: '/portfolio' };
const presentationOwnerEmail = 'mohammadfaisalpirzada@gmail.com';

// Items shown directly in the desktop bar. GGSS / Contact / Portfolio / My Presentations
// move into the "More" overflow menu on desktop to keep the bar from feeling crowded.
// Mobile keeps the full list in its drawer, unchanged.
const desktopMainItems = navItems.filter((item) => item.href !== '/ggss-nishtar-road' && item.href !== '/contact');
const desktopMoreItems = [
  { label: 'GGSS Nishtar Road', href: '/ggss-nishtar-road' },
  { label: 'Contact', href: '/contact' },
  secondaryNavItem,
];

export default function Navbar() {
  const theme = getCurrentTheme();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [openDesktopDropdown, setOpenDesktopDropdown] = useState<string | null>(null);
  const [openMobileDropdown, setOpenMobileDropdown] = useState<string | null>(null);
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const pathname = usePathname();
  const safePathname = pathname || '/';
  const router = useRouter();
  const signInHref = `/auth/signin?callbackUrl=${encodeURIComponent(safePathname)}`;
  const { data: session, status } = useSession();
  const canAccessPresentations = session?.user?.email?.toLowerCase() === presentationOwnerEmail;
  const headerRef = useRef<HTMLElement | null>(null);
  const moreMenuRef = useRef<HTMLDivElement | null>(null);

  const isActiveRoute = (href: string) => {
    if (href === '/') {
      return safePathname === '/';
    }

    return safePathname === href || safePathname.startsWith(`${href}/`);
  };

  const isItemActive = (item: NavItem) => {
    if (isActiveRoute(item.href)) {
      return true;
    }

    return item.children?.some((child) => isActiveRoute(child.href)) ?? false;
  };

  useEffect(() => {
    // '' (not 'auto') restores the stylesheet value. 'auto' turned <body> into its own scroll box,
    // which silently broke every sticky element on the site (this menu bar, reader toolbars).
    document.body.style.overflow = isMobileOpen ? 'hidden' : '';

    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileOpen]);

  useEffect(() => {
    setIsMobileOpen(false);
    setOpenDesktopDropdown(null);
    setOpenMobileDropdown(null);
    setIsMoreOpen(false);
  }, [safePathname]);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains('dark'));

    // If user has not set a manual override, listen to screen/device brightness changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleSystemChange = (e: MediaQueryListEvent) => {
      try {
        if (!localStorage.getItem('ms-theme')) {
          const systemDark = e.matches;
          setIsDark(systemDark);
          document.documentElement.classList.toggle('dark', systemDark);
        }
      } catch {}
    };

    mediaQuery.addEventListener('change', handleSystemChange);
    return () => mediaQuery.removeEventListener('change', handleSystemChange);
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle('dark', next);
    try {
      localStorage.setItem('ms-theme', next ? 'dark' : 'light');
    } catch {}
  };

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setOpenDesktopDropdown(null);
      }
      if (moreMenuRef.current && !moreMenuRef.current.contains(event.target as Node)) {
        setIsMoreOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleNavbarSignIn = () => {
    const hostname = typeof window !== 'undefined' ? window.location.hostname.toLowerCase() : '';
    const isGgssDomain = hostname === 'ggssnishtarroad.themastersahib.com' || hostname.startsWith('ggssnishtarroad.');

    if (isGgssDomain) {
      router.push(signInHref);
      return;
    }

    const callbackUrl = typeof window !== 'undefined' ? window.location.href : safePathname;
    void signIn('google', { callbackUrl }, { prompt: 'select_account' });
  };

  const isLightNav = theme.primaryText !== '#ffffff';

  return (
    <header
      ref={headerRef}
      data-site-header
      className={`sticky top-0 z-40 w-full border-b bg-gradient-to-r ${theme.navGradient} ${
        isLightNav
          ? 'border-white/60 text-slate-900'
          : 'border-white/15 text-white'
      } shadow-md transition-colors duration-300`}
    >
      <nav className="mx-auto flex w-full max-w-[1700px] items-center justify-between gap-4 px-3 py-3 sm:px-6 lg:px-10">
        <Link
          href="/"
          className={`flex shrink-0 items-center gap-2.5 rounded-xl px-2 py-1 transition ${
            isLightNav ? 'hover:bg-white/50' : 'hover:bg-white/10'
          }`}
          aria-label="Go to home page"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/80 bg-white shadow-sm">
            <Image
              src="/images/main_logo.png"
              alt="TheMasterSahib Logo"
              width={48}
              height={48}
              className="h-full w-full scale-110 object-contain"
            />
          </span>
          <div className="shrink-0">
            <p className="whitespace-nowrap text-base font-extrabold leading-tight sm:text-xl">TheMasterSahib</p>
            <p className={`hidden whitespace-nowrap text-xs sm:block ${isLightNav ? 'text-slate-800 font-medium' : 'text-teal-200 font-medium'}`}>
              Smart Learning
            </p>
          </div>
        </Link>

        <ul className="hidden items-center gap-1 xl:gap-1.5 lg:flex shrink-0">
          {desktopMainItems.map((item) => {
            const isOpen = openDesktopDropdown === item.href;
            const isActive = isItemActive(item);

            if (item.children) {
              return (
                <li
                  key={item.href}
                  className="relative pb-2 -mb-2 shrink-0"
                  onMouseEnter={() => setOpenDesktopDropdown(item.href)}
                  onMouseLeave={() => setOpenDesktopDropdown((current) => (current === item.href ? null : current))}
                >
                  <div
                    className={`inline-flex shrink-0 items-center whitespace-nowrap overflow-hidden rounded-lg text-sm font-semibold transition ${
                      isActive
                        ? 'bg-white text-slate-900 shadow-sm'
                        : isLightNav
                        ? 'text-slate-900 hover:bg-white/60 hover:text-slate-950'
                        : 'text-indigo-50 hover:bg-white/15 hover:text-white'
                    }`}
                  >
                    <Link
                      href={item.href}
                      className="relative inline-flex items-center px-3 py-2 whitespace-nowrap"
                    >
                      <span>{item.desktopLabel ?? item.label}</span>
                      {typeof item.badgeCount === 'number' && item.badgeCount > 0 ? (
                        <span
                          className="-mt-3 ml-1.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-600 px-1.5 text-xs font-black leading-none text-white shadow-md"
                          title={`${item.badgeCount} uploaded software`}
                          aria-label={`${item.badgeCount} uploaded software`}
                        >
                          {item.badgeCount}
                        </span>
                      ) : null}
                    </Link>
                    <button
                      type="button"
                      onClick={() => setOpenDesktopDropdown((current) => (current === item.href ? null : item.href))}
                      className="border-l border-current/15 px-2.5 py-2"
                      aria-label={`Open ${item.label} menu`}
                    >
                      <HiChevronDown className={`h-4 w-4 transition ${isOpen ? 'rotate-180' : ''}`} />
                    </button>
                  </div>

                  <div
                    className={`absolute left-0 top-full z-50 w-[22rem] pt-2 text-slate-900 transition-all duration-200 ${
                      isOpen ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-1 opacity-0 pointer-events-none'
                    }`}
                  >
                    <div className="max-h-[75vh] overflow-y-auto overscroll-contain rounded-2xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                      <Link
                        href={item.href}
                        className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-900 transition hover:bg-teal-50 hover:text-teal-800 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                      >
                        <span>Open All {item.desktopLabel ?? item.label}</span>
                        {typeof item.badgeCount === 'number' && item.badgeCount > 0 ? (
                          <span
                            className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-600 px-1.5 text-xs font-black leading-none text-white shadow-md"
                            title={`${item.badgeCount} uploaded software`}
                          >
                            {item.badgeCount}
                          </span>
                        ) : null}
                      </Link>

                      <div className="mt-2 grid gap-1">
                        {item.children.map((child) => (
                          <Link
                            key={child.href}
                            href={child.href}
                            className={`rounded-xl px-3 py-2.5 transition hover:bg-slate-50 dark:hover:bg-slate-800 ${
                              isActiveRoute(child.href) ? 'bg-teal-50/80 dark:bg-slate-800' : ''
                            }`}
                          >
                            <span className="block text-sm font-semibold text-slate-900 dark:text-slate-100">{child.label}</span>
                            <span className="mt-0.5 block text-xs leading-5 text-slate-600 dark:text-slate-400">{child.description}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                </li>
              );
            }

            return (
              <li key={item.href} className="shrink-0">
                <Link
                  href={item.href}
                  className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-white text-slate-900 shadow-sm'
                      : isLightNav
                      ? 'text-slate-900 hover:bg-white/60 hover:text-slate-950'
                      : 'text-indigo-50 hover:bg-white/15 hover:text-white'
                  }`}
                >
                  <span className="relative inline-flex items-center">
                    <span>{item.desktopLabel ?? item.label}</span>
                    {typeof item.badgeCount === 'number' && item.badgeCount > 0 ? (
                      <span
                        className="-mt-3 ml-1.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-600 px-1.5 text-xs font-black leading-none text-white shadow-md"
                        title={`${item.badgeCount} uploaded software`}
                        aria-label={`${item.badgeCount} uploaded software`}
                      >
                        {item.badgeCount}
                      </span>
                    ) : null}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="hidden items-center gap-3 lg:flex">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition ${
              isLightNav
                ? 'border-white/80 bg-white/70 text-slate-900 hover:bg-white shadow-sm'
                : 'border-white/30 bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            {isDark ? <HiOutlineSun className="h-5 w-5" /> : <HiOutlineMoon className="h-5 w-5" />}
          </button>
          <div className="relative" ref={moreMenuRef}>
            <button
              type="button"
              onClick={() => setIsMoreOpen((current) => !current)}
              aria-label="More links"
              title="More links"
              aria-expanded={isMoreOpen}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition ${
                isMoreOpen
                  ? 'border-white bg-white text-slate-900 shadow-sm'
                  : isLightNav
                  ? 'border-white/80 bg-white/70 text-slate-900 hover:bg-white shadow-sm'
                  : 'border-white/30 bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <HiOutlineMenuAlt3 className="h-5 w-5" />
            </button>

            <div
              className={`absolute right-0 top-full z-50 w-56 pt-2 text-slate-900 transition-all duration-200 ${
                isMoreOpen ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-1 opacity-0 pointer-events-none'
              }`}
            >
              <div className="rounded-2xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                {desktopMoreItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`block rounded-xl px-3 py-2.5 text-sm font-semibold transition hover:bg-slate-50 dark:text-slate-100 dark:hover:bg-slate-800 ${
                      isActiveRoute(item.href) ? 'bg-teal-50/80 text-teal-800 dark:bg-slate-800' : ''
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
                {canAccessPresentations ? (
                  <>
                    <Link
                      href="/client-projects"
                      className={`block rounded-xl px-3 py-2.5 text-sm font-semibold transition hover:bg-slate-50 dark:text-slate-100 dark:hover:bg-slate-800 ${
                        isActiveRoute('/client-projects') ? 'bg-teal-50/80 dark:bg-slate-800 text-teal-700 dark:text-teal-400' : ''
                      }`}
                    >
                      Client Projects
                    </Link>
                    <Link
                      href="/my-presentations"
                      className={`block rounded-xl px-3 py-2.5 text-sm font-semibold transition hover:bg-slate-50 dark:text-slate-100 dark:hover:bg-slate-800 ${
                        isActiveRoute('/my-presentations') ? 'bg-teal-50/80 dark:bg-slate-800' : ''
                      }`}
                    >
                      My Presentations
                    </Link>
                  </>
                ) : null}
              </div>
            </div>
          </div>

          {status === 'loading' ? (
            <div className={`rounded-full border border-white/60 bg-white/60 px-4 py-2 text-sm ${isLightNav ? 'text-slate-900' : 'text-indigo-50'}`}>
              Loading...
            </div>
          ) : session ? (
            <div className="flex items-center gap-3 rounded-full border border-white/80 bg-white/80 px-3 py-1.5 shadow-sm">
              {session.user?.image && (
                <div className="h-8 w-8 overflow-hidden rounded-full border border-slate-200">
                  <Image
                    src={session.user.image}
                    alt={session.user.name || 'Profile'}
                    width={32}
                    height={32}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
              <div className="text-xs leading-snug">
                <span className={`font-semibold ${isLightNav ? 'text-slate-900' : 'text-white'}`}>{session.user?.name || 'User'}</span>
                <button
                  type="button"
                  onClick={() => signOut()}
                  className={`ml-2 inline whitespace-nowrap text-xs font-medium transition underline-offset-2 hover:underline ${isLightNav ? 'text-slate-600 hover:text-slate-950' : 'text-indigo-100 hover:text-white'}`}
                >
                  Sign out
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={handleNavbarSignIn}
              className={`rounded-full border px-4 py-2 text-sm font-bold shadow-sm transition ${
                isLightNav
                  ? 'border-white bg-white text-slate-900 hover:bg-slate-50'
                  : 'border-white bg-white/20 text-white hover:bg-white/30'
              }`}
            >
              Sign in
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition ${
              isLightNav
                ? 'border-white/80 bg-white/75 text-slate-900 hover:bg-white shadow-sm'
                : 'border-white/30 bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            {isDark ? <HiOutlineSun className="h-5 w-5" /> : <HiOutlineMoon className="h-5 w-5" />}
          </button>
          <button
            type="button"
            className={`inline-flex items-center justify-center rounded-lg border p-2 transition ${
              isLightNav
                ? 'border-white/80 bg-white/75 text-slate-900 hover:bg-white shadow-sm'
                : 'border-white/30 bg-white/10 text-white hover:bg-white/20'
            }`}
            onClick={() => setIsMobileOpen((current) => !current)}
            aria-label={isMobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            title={isMobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {isMobileOpen ? <HiOutlineX className="h-6 w-6" /> : <HiOutlineMenuAlt3 className="h-6 w-6" />}
          </button>
        </div>
      </nav>

      {isMobileOpen ? (
        <div className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-slate-900/90 backdrop-blur-sm lg:hidden">
          <div className="mx-auto flex w-full max-w-md flex-col px-6 pb-16 pt-8">
            <div className="sticky top-0 z-10 -mx-6 mb-6 flex items-center justify-between bg-slate-900/95 px-6 pb-4 pt-1 backdrop-blur-sm">
              <span className="text-lg font-bold">Navigation</span>
              <button
                type="button"
                onClick={() => setIsMobileOpen(false)}
                className="rounded-lg border border-white/30 bg-white/10 p-2"
                aria-label="Close navigation menu"
              >
                <HiOutlineX className="h-6 w-6" />
              </button>
            </div>

            <ul className="space-y-3">
              {navItems.map((item) => {
                if (item.children) {
                  const isOpen = openMobileDropdown === item.href;

                  return (
                    <li key={item.href} className="rounded-xl border border-white/20 bg-white/10">
                      <button
                        type="button"
                        onClick={() => setOpenMobileDropdown((current) => (current === item.href ? null : item.href))}
                        className="flex w-full items-center justify-between px-4 py-3 text-left text-base font-semibold text-white"
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <span>{item.label}</span>
                          {typeof item.badgeCount === 'number' && item.badgeCount > 0 ? (
                            <span
                              className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-600 px-1.5 text-xs font-black leading-none text-white shadow-md"
                              title={`${item.badgeCount} uploaded software`}
                            >
                              {item.badgeCount}
                            </span>
                          ) : null}
                        </span>
                        <HiChevronDown className={`h-5 w-5 transition ${isOpen ? 'rotate-180' : ''}`} />
                      </button>

                      {isOpen ? (
                        <div className="space-y-2 px-3 pb-3">
                          <Link
                            href={item.href}
                            className="flex items-center justify-between rounded-xl bg-white/15 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
                            onClick={() => setIsMobileOpen(false)}
                          >
                            <span>Open All {item.label}</span>
                            {typeof item.badgeCount === 'number' && item.badgeCount > 0 ? (
                              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-600 px-1.5 text-xs font-black leading-none text-white shadow-md">
                                {item.badgeCount}
                              </span>
                            ) : null}
                          </Link>

                          {item.children.map((child) => (
                            <Link
                              key={child.href}
                              href={child.href}
                              className="block rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 transition hover:bg-white/10"
                              onClick={() => setIsMobileOpen(false)}
                            >
                              <span className="block text-sm font-semibold text-white">{child.label}</span>
                              <span className="mt-1 block text-xs leading-5 text-indigo-100">{child.description}</span>
                            </Link>
                          ))}
                        </div>
                      ) : null}
                    </li>
                  );
                }

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={`flex items-center justify-between rounded-xl border px-4 py-3 text-base font-semibold transition ${
                        isActiveRoute(item.href)
                          ? 'border-white/70 bg-white text-indigo-700'
                          : 'border-white/20 bg-white/10 text-white hover:bg-white/20'
                      }`}
                      onClick={() => setIsMobileOpen(false)}
                    >
                      <span>{item.label}</span>
                      {typeof item.badgeCount === 'number' && item.badgeCount > 0 ? (
                        <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-600 px-1.5 text-xs font-black leading-none text-white shadow-md">
                          {item.badgeCount}
                        </span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="mt-6 rounded-2xl border border-white/20 bg-white/10 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-100">More</p>
              <Link
                href={secondaryNavItem.href}
                className={`mt-3 block rounded-xl border px-4 py-3 text-base font-semibold transition ${
                  isActiveRoute(secondaryNavItem.href)
                    ? 'border-white/70 bg-white text-indigo-700'
                    : 'border-white/20 bg-white/10 text-white hover:bg-white/20'
                }`}
                onClick={() => setIsMobileOpen(false)}
              >
                {secondaryNavItem.label}
              </Link>

              {canAccessPresentations ? (
                <>
                  <Link
                    href="/client-projects"
                    className="mt-3 block rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-base font-semibold text-white transition hover:bg-white/20"
                    onClick={() => setIsMobileOpen(false)}
                  >
                    💼 Client Projects
                  </Link>
                  <Link
                    href="/my-presentations"
                    className="mt-3 block rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-base font-semibold text-white transition hover:bg-white/20"
                    onClick={() => setIsMobileOpen(false)}
                  >
                    My Presentations
                  </Link>
                </>
              ) : null}

              {status === 'loading' ? (
                <div className="mt-3 text-sm text-indigo-100">Loading...</div>
              ) : session ? (
                <div className="mt-4 rounded-xl border border-white/20 bg-white/10 p-3">
                  <div className="flex items-center gap-3">
                    {session.user?.image && (
                      <div className="h-10 w-10 overflow-hidden rounded-full border border-white/30">
                        <Image
                          src={session.user.image}
                          alt={session.user.name || 'Profile'}
                          width={40}
                          height={40}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-white">{session.user?.name || 'User'}</p>
                      <p className="text-xs text-indigo-100">{session.user?.email}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      signOut();
                      setIsMobileOpen(false);
                    }}
                    className="mt-3 w-full rounded-lg border border-rose-300/30 bg-rose-500/10 px-4 py-2 text-sm font-semibold text-rose-100 transition hover:bg-rose-500/20"
                  >
                    Sign out
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    handleNavbarSignIn();
                    setIsMobileOpen(false);
                  }}
                  className="mt-3 w-full rounded-lg border border-white/20 bg-white/10 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
                >
                  Sign in with Google
                </button>
              )}
            </div>

            <div className="mt-auto pb-8 text-sm text-indigo-100">themastersahib.com | Responsive Learning Platform</div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
