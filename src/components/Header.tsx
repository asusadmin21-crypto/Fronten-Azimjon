import React from 'react';
import { Moon, Sun, LogIn, LogOut, Globe } from 'lucide-react';
import { useApp, type ActiveSection } from '../context/AppContext';
import type { Language } from '../types/app';

export const Header: React.FC = () => {
  const {
    lang,
    setLang,
    t,
    theme,
    toggleTheme,
    activeSection,
    setActiveSection,
    firebaseUser,
    profile,
    effectiveRole,
    loginWithGoogle,
    logout,
  } = useApp();

  const navItems: Array<{ id: ActiveSection; label: string; show: boolean }> = [
    { id: 'academy', label: t.navAcademy, show: true },
    { id: 'tutor', label: t.navTutor, show: true },
    { id: 'workspace', label: t.navWorkspace, show: true },
    { id: 'parent', label: t.navParent, show: true },
    { id: 'admin', label: t.navAdmin, show: effectiveRole === 'admin' },
  ];

  const roleText =
    effectiveRole === 'admin'
      ? t.roleAdmin
      : effectiveRole === 'teacher'
      ? t.roleTeacher
      : effectiveRole === 'parent'
      ? t.roleParent
      : t.roleStudent;

  return (
    <div className="sticky top-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => setActiveSection('academy')}
          className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
        >
          {t.brand}
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav className="hidden md:flex items-center gap-6">
          {navItems
            .filter((item) => item.show)
            .map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                    isActive
                      ? 'text-blue-600 dark:text-blue-400 border-blue-600 dark:border-blue-400'
                      : 'text-slate-600 dark:text-slate-300 border-transparent hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          {firebaseUser ? (
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t.signOut}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={loginWithGoogle}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{t.signInGoogle}</span>
            </button>
          )}
        </div>
      </header>

      {/* Workspace utility strip below top bar (Language switcher, Theme, Mobile Nav, User role info) */}
      <div className="border-t border-slate-100 dark:border-slate-900 bg-slate-50/80 dark:bg-slate-900/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-3">
          {/* Mobile nav links */}
          <div className="flex md:hidden items-center gap-3 overflow-x-auto">
            {navItems
              .filter((item) => item.show)
              .map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={`text-xs font-medium whitespace-nowrap shrink-0 px-2.5 py-1 rounded-md ${
                    activeSection === item.id
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              ))}
          </div>

          {/* Unboxed clean metadata on desktop */}
          <div className="hidden md:flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
            {firebaseUser ? (
              <>
                <span className="font-medium text-slate-900 dark:text-slate-200">
                  {profile?.displayName || firebaseUser.email}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {t.roleLabel}: <strong className="text-blue-600 dark:text-blue-400">{roleText}</strong>
                </span>
                {profile?.groupName && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{profile.groupName}</span>
                  </>
                )}
              </>
            ) : (
              <span>{t.heroEyebrow}</span>
            )}
          </div>

          {/* Language & Theme controls */}
          <div className="flex items-center gap-3 ml-auto">
            <div className="flex items-center gap-1 p-0.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg">
              <Globe className="w-3.5 h-3.5 text-slate-400 ml-1.5 mr-0.5" />
              {(['uz', 'ru', 'en'] as Language[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  className={`px-2 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer uppercase ${
                    lang === code
                      ? 'bg-slate-900 dark:bg-blue-600 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
