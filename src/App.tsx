import { useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard,
  Palette,
  Sparkles,
  Layers,
  Repeat2,
  Package,
  ListOrdered,
  Mail,
  Footprints,
  Images,
  Users,
  Settings,
  ExternalLink,
  Save,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import type { CmsMetadata, MediaAsset, SiteContent, WaitlistSubmission } from '../shared/cmsTypes';
import { cmsApi, getSessionToken, setSessionToken, type OverviewResponse } from './cms/api';
import { AuthScreen } from './cms/AuthScreen';
import {
  BrandEditor,
  ConceptEditor,
  FooterEditor,
  HeroEditor,
  HowItWorksEditor,
  ProductsEditor,
  SettingsEditor,
  SwapEditor,
  WaitlistCopyEditor,
} from './cms/ContentEditors';
import { MediaPanel } from './cms/MediaPanel';
import { WaitlistPanel } from './cms/WaitlistPanel';

type NavKey =
  | 'overview'
  | 'brand'
  | 'hero'
  | 'concept'
  | 'swap'
  | 'products'
  | 'how'
  | 'waitlist-copy'
  | 'footer'
  | 'media'
  | 'leads'
  | 'settings';

const NAV_ITEMS: Array<{ key: NavKey; label: string; group: 'Overview' | 'Site Content' | 'Manage'; icon: typeof LayoutDashboard }> = [
  { key: 'overview', label: 'Overview', group: 'Overview', icon: LayoutDashboard },
  { key: 'brand', label: 'Brand & SEO', group: 'Site Content', icon: Palette },
  { key: 'hero', label: 'Hero & Marquee', group: 'Site Content', icon: Sparkles },
  { key: 'concept', label: '01 Concept', group: 'Site Content', icon: Layers },
  { key: 'swap', label: '02 The Swap', group: 'Site Content', icon: Repeat2 },
  { key: 'products', label: '03 Products', group: 'Site Content', icon: Package },
  { key: 'how', label: '04 How It Works', group: 'Site Content', icon: ListOrdered },
  { key: 'waitlist-copy', label: '05 Waitlist Copy', group: 'Site Content', icon: Mail },
  { key: 'footer', label: 'Footer & Links', group: 'Site Content', icon: Footprints },
  { key: 'media', label: 'Media Library', group: 'Manage', icon: Images },
  { key: 'leads', label: 'Waitlist Leads', group: 'Manage', icon: Users },
  { key: 'settings', label: 'Settings', group: 'Manage', icon: Settings },
];

const CONTENT_TABS = new Set<NavKey>([
  'brand',
  'hero',
  'concept',
  'swap',
  'products',
  'how',
  'waitlist-copy',
  'footer',
]);

export default function App() {
  const [authLoading, setAuthLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [usesEnvPassword, setUsesEnvPassword] = useState(false);

  const [activeTab, setActiveTab] = useState<NavKey>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [savedContent, setSavedContent] = useState<SiteContent | null>(null);
  const [draftContent, setDraftContent] = useState<SiteContent | null>(null);
  const [meta, setMeta] = useState<CmsMetadata | null>(null);
  const [overview, setOverview] = useState<OverviewResponse | null>(null);
  const [waitlist, setWaitlist] = useState<WaitlistSubmission[]>([]);
  const [media, setMedia] = useState<MediaAsset[]>([]);

  const [dataLoading, setDataLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ msg: string; isError?: boolean } | null>(null);

  const notify = (msg: string, isError = false) => {
    setToast({ msg, isError });
    window.setTimeout(() => {
      setToast((cur) => (cur?.msg === msg ? null : cur));
    }, 3400);
  };

  useEffect(() => {
    let active = true;
    cmsApi
      .authStatus()
      .then((status) => {
        if (!active) return;
        setNeedsSetup(status.needsSetup);
        setUsesEnvPassword(status.usesEnvPassword);
        setAuthenticated(status.authenticated && Boolean(getSessionToken()));
      })
      .catch(() => {
        if (active) notify('Could not reach CMS server.', true);
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function loadAllData() {
    setDataLoading(true);
    try {
      const [contentRes, overviewRes, waitlistRes, mediaRes] = await Promise.all([
        cmsApi.getContent(),
        cmsApi.getOverview(),
        cmsApi.listWaitlist(),
        cmsApi.listMedia(),
      ]);
      setSavedContent(contentRes.content);
      setDraftContent(contentRes.content);
      setMeta(contentRes.meta);
      setOverview(overviewRes);
      setWaitlist(waitlistRes.items);
      setMedia(mediaRes.items);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to load CMS data.', true);
    } finally {
      setDataLoading(false);
    }
  }

  useEffect(() => {
    if (authenticated) {
      loadAllData();
    }
  }, [authenticated]);

  const isDirty = useMemo(() => {
    if (!savedContent || !draftContent) return false;
    return JSON.stringify(savedContent) !== JSON.stringify(draftContent);
  }, [savedContent, draftContent]);

  async function handleSave() {
    if (!draftContent || !isDirty) return;
    setSaving(true);
    try {
      const res = await cmsApi.saveContent(draftContent);
      setSavedContent(res.content);
      setDraftContent(res.content);
      setMeta(res.meta);
      const ov = await cmsApi.getOverview();
      setOverview(ov);
      notify('Changes saved and live on the website.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to save changes.', true);
    } finally {
      setSaving(false);
    }
  }

  async function handleResetDefaults() {
    setSaving(true);
    try {
      const res = await cmsApi.resetContent();
      setSavedContent(res.content);
      setDraftContent(res.content);
      setMeta(res.meta);
      notify('Website content reset to SlapTite defaults.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to reset.', true);
    } finally {
      setSaving(false);
    }
  }

  function handleSignOut() {
    setSessionToken(null);
    setAuthenticated(false);
    setDraftContent(null);
    setSavedContent(null);
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F6F7F9] text-sm text-neutral-500">
        Loading SlapTite CMS…
      </div>
    );
  }

  if (!authenticated) {
    return (
      <AuthScreen
        needsSetup={needsSetup}
        usesEnvPassword={usesEnvPassword}
        onAuthenticated={() => {
          setNeedsSetup(false);
          setAuthenticated(true);
        }}
      />
    );
  }

  const activeNav = NAV_ITEMS.find((i) => i.key === activeTab) ?? NAV_ITEMS[0];
  const groups: Array<'Overview' | 'Site Content' | 'Manage'> = ['Overview', 'Site Content', 'Manage'];

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#14161B] text-white">
      <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
        <a href="/admin" className="flex items-center gap-2.5">
          <img src="/logofile.png" alt="SlapTite" className="h-9 w-auto object-contain" />
        </a>
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          aria-label="Close navigation"
          className="lg:hidden w-8 h-8 rounded-lg flex items-center justify-center text-neutral-400 hover:text-white cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="CMS sections">
        {groups.map((group) => (
          <div key={group}>
            <div className="px-2.5 mb-1.5 text-[11px] font-medium text-neutral-500">{group}</div>
            <div className="space-y-0.5">
              {NAV_ITEMS.filter((item) => item.group === group).map((item) => {
                const Icon = item.icon;
                const active = item.key === activeTab;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.key);
                      setMobileNavOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-2.5 h-9 rounded-lg text-sm transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#E8334A] text-white font-medium'
                        : 'text-neutral-300 hover:bg-white/8 hover:text-white'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                    {item.key === 'leads' ? (
                      <span className={`font-mono text-xs tabular-nums ${active ? 'text-white/90' : 'text-neutral-500'}`}>
                        {waitlist.length}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-white/10 space-y-1">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center gap-2.5 px-2.5 h-9 rounded-lg text-sm text-neutral-300 hover:bg-white/8 hover:text-white transition-colors"
        >
          <ExternalLink className="w-4 h-4" />
          <span>View Live Site</span>
        </a>
        <button
          type="button"
          onClick={handleSignOut}
          className="w-full flex items-center gap-2.5 px-2.5 h-9 rounded-lg text-sm text-neutral-400 hover:bg-white/8 hover:text-white transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F6F7F9] text-[#14161B]">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-[248px] shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {mobileNavOpen ? (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/50 flex"
          onClick={() => setMobileNavOpen(false)}
        >
          <aside className="w-[260px] h-full" onClick={(e) => e.stopPropagation()}>
            {sidebarContent}
          </aside>
        </div>
      ) : null}

      {/* Main area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-neutral-200 px-4 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden w-9 h-9 rounded-lg border border-neutral-200 flex items-center justify-center text-neutral-700 cursor-pointer shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="text-neutral-500 hidden sm:inline">SlapTite CMS</span>
              <span className="text-neutral-300 hidden sm:inline">/</span>
              <h1 className="font-semibold text-[#14161B] truncate">{activeNav.label}</h1>
            </div>
            {isDirty ? (
              <span className="hidden md:inline text-xs font-medium text-[#D97706] whitespace-nowrap">
                · Unsaved changes
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {CONTENT_TABS.has(activeTab) || isDirty ? (
              <>
                <button
                  type="button"
                  disabled={!isDirty || saving}
                  onClick={() => savedContent && setDraftContent(savedContent)}
                  className="hidden sm:inline-flex items-center h-9 px-3 rounded-lg border border-neutral-300 bg-white text-xs font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-40 cursor-pointer whitespace-nowrap"
                >
                  Discard
                </button>
                <button
                  type="button"
                  disabled={!isDirty || saving}
                  onClick={handleSave}
                  className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#E8334A] text-white text-xs font-medium hover:bg-[#d32a40] disabled:opacity-45 cursor-pointer whitespace-nowrap"
                >
                  <Save className="w-3.5 h-3.5" />
                  {saving ? 'Saving…' : 'Save Changes'}
                </button>
              </>
            ) : (
              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-neutral-300 bg-white text-xs font-medium text-[#14161B] hover:bg-neutral-50 whitespace-nowrap"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Live Site
              </a>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8 max-w-[1160px] w-full mx-auto">
          {dataLoading || !draftContent ? (
            <div className="space-y-4">
              <div className="h-24 bg-white border border-neutral-200 rounded-xl animate-pulse" />
              <div className="h-64 bg-white border border-neutral-200 rounded-xl animate-pulse" />
            </div>
          ) : null}

          {!dataLoading && draftContent && activeTab === 'overview' ? (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-neutral-200 rounded-xl p-5">
                  <div className="text-xs text-neutral-500">Total Waitlist Signups</div>
                  <div className="text-2xl font-semibold text-[#14161B] mt-1 font-mono tabular-nums">
                    {waitlist.length}
                  </div>
                </div>
                <div className="bg-white border border-neutral-200 rounded-xl p-5">
                  <div className="text-xs text-neutral-500">New Unread Leads</div>
                  <div className="text-2xl font-semibold text-[#14161B] mt-1 font-mono tabular-nums">
                    {waitlist.filter((w) => w.status === 'new').length}
                  </div>
                </div>
                <div className="bg-white border border-neutral-200 rounded-xl p-5">
                  <div className="text-xs text-neutral-500">Launch Product Cards</div>
                  <div className="text-2xl font-semibold text-[#14161B] mt-1 font-mono tabular-nums">
                    {draftContent.launching.products.length}
                  </div>
                </div>
                <div className="bg-white border border-neutral-200 rounded-xl p-5">
                  <div className="text-xs text-neutral-500">Media Assets</div>
                  <div className="text-2xl font-semibold text-[#14161B] mt-1 font-mono tabular-nums">
                    {media.length}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <section className="lg:col-span-7 bg-white border border-neutral-200 rounded-xl p-6">
                  <div className="flex items-center justify-between pb-4 mb-4 border-b border-neutral-100">
                    <h2 className="text-sm font-semibold text-[#14161B]">Recent Waitlist Signups</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('leads')}
                      className="text-xs font-medium text-[#E8334A] hover:underline cursor-pointer"
                    >
                      Manage all
                    </button>
                  </div>
                  {waitlist.length === 0 ? (
                    <p className="text-sm text-neutral-500 py-8 text-center">
                      No waitlist signups yet. Test the form on the live site to see entries arrive here.
                    </p>
                  ) : (
                    <div className="divide-y divide-neutral-100">
                      {waitlist.slice(0, 6).map((item) => (
                        <div key={item.id} className="py-2.5 flex items-center justify-between gap-4 text-sm">
                          <div className="min-w-0">
                            <div className="font-medium text-[#14161B] truncate">
                              {item.name || item.email}
                            </div>
                            <div className="text-xs text-neutral-500 truncate">
                              {item.email} · {item.interest}
                            </div>
                          </div>
                          <div className="text-xs text-neutral-400 font-mono tabular-nums whitespace-nowrap">
                            {new Date(item.createdAt).toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric',
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                <section className="lg:col-span-5 bg-white border border-neutral-200 rounded-xl p-6">
                  <h2 className="text-sm font-semibold text-[#14161B] pb-4 mb-4 border-b border-neutral-100">
                    Quick Jump
                  </h2>
                  <div className="space-y-1.5">
                    {(
                      [
                        ['brand', 'Logos, Contact Email & SEO'],
                        ['hero', 'Hero Headline & Banner Cap'],
                        ['products', 'Manage Launch Product Cards'],
                        ['media', 'Upload Photos & Assets'],
                        ['leads', 'Export Waitlist CSV'],
                      ] as Array<[NavKey, string]>
                    ).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setActiveTab(key)}
                        className="w-full text-left px-3 h-10 rounded-lg border border-neutral-200 hover:border-neutral-400 text-sm text-[#14161B] flex items-center justify-between transition-colors cursor-pointer"
                      >
                        <span>{label}</span>
                        <span className="text-neutral-400 text-xs">&rarr;</span>
                      </button>
                    ))}
                  </div>
                  {meta || overview?.meta ? (
                    <div className="mt-5 pt-4 border-t border-neutral-100 text-xs text-neutral-500 font-mono tabular-nums">
                      Revision #{(meta || overview?.meta)?.version} · Updated{' '}
                      {new Date((meta || overview?.meta)!.updatedAt).toLocaleString()}
                    </div>
                  ) : null}
                </section>
              </div>
            </div>
          ) : null}

          {!dataLoading && draftContent && activeTab === 'brand' ? (
            <BrandEditor
              content={draftContent}
              onChange={setDraftContent}
              media={media}
              onMediaUploaded={(asset) => setMedia((prev) => [asset, ...prev])}
            />
          ) : null}

          {!dataLoading && draftContent && activeTab === 'hero' ? (
            <HeroEditor
              content={draftContent}
              onChange={setDraftContent}
              media={media}
              onMediaUploaded={(asset) => setMedia((prev) => [asset, ...prev])}
            />
          ) : null}

          {!dataLoading && draftContent && activeTab === 'concept' ? (
            <ConceptEditor
              content={draftContent}
              onChange={setDraftContent}
              media={media}
              onMediaUploaded={(asset) => setMedia((prev) => [asset, ...prev])}
            />
          ) : null}

          {!dataLoading && draftContent && activeTab === 'swap' ? (
            <SwapEditor
              content={draftContent}
              onChange={setDraftContent}
              media={media}
              onMediaUploaded={(asset) => setMedia((prev) => [asset, ...prev])}
            />
          ) : null}

          {!dataLoading && draftContent && activeTab === 'products' ? (
            <ProductsEditor
              content={draftContent}
              onChange={setDraftContent}
              media={media}
              onMediaUploaded={(asset) => setMedia((prev) => [asset, ...prev])}
            />
          ) : null}

          {!dataLoading && draftContent && activeTab === 'how' ? (
            <HowItWorksEditor
              content={draftContent}
              onChange={setDraftContent}
              media={media}
              onMediaUploaded={(asset) => setMedia((prev) => [asset, ...prev])}
            />
          ) : null}

          {!dataLoading && draftContent && activeTab === 'waitlist-copy' ? (
            <WaitlistCopyEditor content={draftContent} onChange={setDraftContent} />
          ) : null}

          {!dataLoading && draftContent && activeTab === 'footer' ? (
            <FooterEditor content={draftContent} onChange={setDraftContent} />
          ) : null}

          {!dataLoading && draftContent && activeTab === 'media' ? (
            <MediaPanel
              media={media}
              onUploaded={(asset) => setMedia((prev) => [asset, ...prev])}
              onDeleted={(id) => setMedia((prev) => prev.filter((m) => m.id !== id))}
              onNotify={notify}
            />
          ) : null}

          {!dataLoading && draftContent && activeTab === 'leads' ? (
            <WaitlistPanel
              items={waitlist}
              interests={draftContent.waitlist.interests}
              onChange={setWaitlist}
              onNotify={notify}
            />
          ) : null}

          {!dataLoading && draftContent && activeTab === 'settings' ? (
            <SettingsEditor
              content={draftContent}
              usesEnvPassword={usesEnvPassword}
              onImportContent={(next) => setDraftContent(next)}
              onResetDefaults={handleResetDefaults}
              onNotify={notify}
            />
          ) : null}
        </main>
      </div>

      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-lg text-sm font-medium shadow-lg border ${
            toast.isError
              ? 'bg-[#DC2626] text-white border-red-700'
              : 'bg-[#14161B] text-white border-white/10'
          }`}
        >
          {toast.msg}
        </div>
      ) : null}
    </div>
  );
}
