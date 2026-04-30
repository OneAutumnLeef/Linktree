'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { signOut } from 'next-auth/react';
import type { LinkItem, ProfileData, SocialKind, SocialLink } from '@/lib/types';

const SOCIAL_KINDS: SocialKind[] = [
  'instagram',
  'twitter',
  'github',
  'linkedin',
  'youtube',
  'spotify',
  'dribbble',
  'mail',
  'website',
];

interface AnalyticsResponse {
  ok: boolean;
  totals: { all: number; last7: number; last30: number };
  perLink: { id: string; title: string; total: number; last7: number; last30: number }[];
}

interface Props {
  initialProfile: ProfileData;
  initialLinks: LinkItem[];
  adminEmail: string;
}

type Tab = 'profile' | 'links' | 'analytics' | 'settings';

export function Dashboard({ initialProfile, initialLinks, adminEmail }: Props) {
  const [tab, setTab] = useState<Tab>('profile');
  const [profile, setProfile] = useState<ProfileData>(initialProfile);
  const [links, setLinks] = useState<LinkItem[]>(initialLinks);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingLinks, setSavingLinks] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [linksMsg, setLinksMsg] = useState<string | null>(null);

  async function logout() {
    await signOut({ callbackUrl: '/studio' });
  }

  async function saveProfile() {
    setSavingProfile(true);
    setProfileMsg(null);
    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(profile),
      });
      const data = (await res.json()) as { ok: boolean; profile?: ProfileData };
      if (data.ok && data.profile) {
        setProfile(data.profile);
        setProfileMsg('Saved');
      } else {
        setProfileMsg('Save failed');
      }
    } catch {
      setProfileMsg('Network error');
    } finally {
      setSavingProfile(false);
      setTimeout(() => setProfileMsg(null), 2400);
    }
  }

  async function saveLinks() {
    setSavingLinks(true);
    setLinksMsg(null);
    try {
      const res = await fetch('/api/links', {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ links }),
      });
      const data = (await res.json()) as { ok: boolean; links?: LinkItem[] };
      if (data.ok && data.links) {
        setLinks(data.links);
        setLinksMsg('Saved');
      } else {
        setLinksMsg('Save failed');
      }
    } catch {
      setLinksMsg('Network error');
    } finally {
      setSavingLinks(false);
      setTimeout(() => setLinksMsg(null), 2400);
    }
  }

  return (
    <div className="mx-auto flex min-h-[100dvh] max-w-3xl flex-col px-6 py-10">
      <Header onLogout={logout} email={adminEmail} />

      <nav className="mt-10 flex gap-1">
        {(['profile', 'links', 'analytics', 'settings'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className="px-4 py-2 rounded-full transition-colors duration-300"
            style={{
              fontSize: 12,
              fontFamily: 'var(--font-mono)',
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: tab === t ? '#0a0a0a' : 'rgba(255,255,255,0.70)',
              background: tab === t ? '#fff' : 'rgba(255,255,255,0.04)',
              border: tab === t ? '1px solid #fff' : '1px solid rgba(255,255,255,0.10)',
              transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            {t}
          </button>
        ))}
      </nav>

      <div className="mt-10 flex-1">
        {tab === 'profile' && (
          <ProfileEditor
            profile={profile}
            onChange={setProfile}
            onSave={saveProfile}
            saving={savingProfile}
            msg={profileMsg}
          />
        )}
        {tab === 'links' && (
          <LinksEditor
            links={links}
            onChange={setLinks}
            onSave={saveLinks}
            saving={savingLinks}
            msg={linksMsg}
          />
        )}
        {tab === 'analytics' && <AnalyticsPanel />}
        {tab === 'settings' && (
          <SettingsEditor
            profile={profile}
            onChange={setProfile}
            onSave={saveProfile}
            saving={savingProfile}
            msg={profileMsg}
          />
        )}
      </div>
    </div>
  );
}

function Header({ onLogout, email }: { onLogout: () => void; email: string }) {
  return (
    <header className="flex items-center justify-between">
      <div>
        <div
          className="font-mono text-w-40 uppercase"
          style={{ fontSize: 11, letterSpacing: '0.2em' }}
        >
          STUDIO {email ? `· ${email}` : ''}
        </div>
        <h1
          className="text-w-100 mt-1"
          style={{ fontSize: 28, fontWeight: 500, letterSpacing: '-0.02em' }}
        >
          Editorial control
        </h1>
      </div>
      <div className="flex items-center gap-3">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="font-mono text-w-70 hover:text-w-100 transition-colors duration-300"
          style={{
            fontSize: 11,
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          View site →
        </a>
        <button
          onClick={onLogout}
          className="font-mono text-w-40 hover:text-w-100 transition-colors duration-300"
          style={{
            fontSize: 11,
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          Sign out
        </button>
      </div>
    </header>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-10">
      <h2
        className="font-mono text-w-40 mb-4 uppercase"
        style={{ fontSize: 11, letterSpacing: '0.2em' }}
      >
        {title}
      </h2>
      <div className="flex flex-col gap-4">{children}</div>
    </section>
  );
}

function TextField({
  label,
  value,
  onChange,
  placeholder,
  multiline,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  multiline?: boolean;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span
        className="font-mono text-w-40 uppercase"
        style={{ fontSize: 10, letterSpacing: '0.2em' }}
      >
        {label}
      </span>
      {multiline ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={3}
          className="bg-transparent text-white outline-none resize-none"
          style={{
            fontSize: 15,
            padding: '10px 0',
            borderBottom: '1px solid rgba(255,255,255,0.20)',
          }}
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="bg-transparent text-white outline-none"
          style={{
            fontSize: 15,
            padding: '10px 0',
            borderBottom: '1px solid rgba(255,255,255,0.20)',
          }}
        />
      )}
    </label>
  );
}

function SaveBar({
  saving,
  msg,
  onSave,
}: {
  saving: boolean;
  msg: string | null;
  onSave: () => void;
}) {
  return (
    <div className="sticky bottom-0 mt-10 flex items-center gap-4 bg-ink py-4">
      <button
        onClick={onSave}
        disabled={saving}
        className="h-11 rounded-full bg-white px-6 text-ink transition-opacity duration-300 disabled:opacity-50"
        style={{
          fontSize: 14,
          fontWeight: 500,
          transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {saving ? 'Saving…' : 'Save changes'}
      </button>
      {msg ? (
        <span
          className="font-mono text-w-70"
          style={{ fontSize: 11, letterSpacing: '0.2em', textTransform: 'uppercase' }}
        >
          {msg}
        </span>
      ) : null}
    </div>
  );
}

function ProfileEditor({
  profile,
  onChange,
  onSave,
  saving,
  msg,
}: {
  profile: ProfileData;
  onChange: (p: ProfileData) => void;
  onSave: () => void;
  saving: boolean;
  msg: string | null;
}) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadErr, setUploadErr] = useState<string | null>(null);

  async function handleUpload(file: File) {
    setUploading(true);
    setUploadErr(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = (await res.json()) as { ok: boolean; url?: string; error?: string };
      if (data.ok && data.url) {
        onChange({ ...profile, heroImage: data.url });
      } else {
        setUploadErr(data.error ?? 'Upload failed');
      }
    } catch {
      setUploadErr('Upload failed');
    } finally {
      setUploading(false);
    }
  }

  function updateSocial(idx: number, patch: Partial<SocialLink>) {
    const next = [...profile.socials];
    next[idx] = { ...next[idx], ...patch };
    onChange({ ...profile, socials: next });
  }

  function addSocial() {
    onChange({
      ...profile,
      socials: [
        ...profile.socials,
        { id: `s${Date.now()}`, kind: 'website', url: '' },
      ],
    });
  }

  function removeSocial(idx: number) {
    const next = profile.socials.filter((_, i) => i !== idx);
    onChange({ ...profile, socials: next });
  }

  return (
    <>
      <Section title="Identity">
        <TextField
          label="Full name"
          value={profile.name}
          onChange={(v) => onChange({ ...profile, name: v })}
          placeholder="Your Name"
        />
        <TextField
          label="Role · tagline (one line)"
          value={profile.role}
          onChange={(v) => onChange({ ...profile, role: v })}
          placeholder="Designer · Engineer · Wanderer"
        />
        <TextField
          label="Top-left tag"
          value={profile.locationTag}
          onChange={(v) => onChange({ ...profile, locationTag: v })}
          placeholder="CHENNAI — 22:47"
        />
      </Section>

      <Section title="Hero photograph">
        <div className="flex flex-col gap-4">
          <div
            className="relative overflow-hidden rounded-2xl"
            style={{ aspectRatio: '390 / 489', background: '#111' }}
          >
            {profile.heroImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.heroImage}
                alt="Hero preview"
                className="absolute inset-0 h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-w-40 text-sm">
                No image set
              </div>
            )}
          </div>

          <TextField
            label="Image URL (or upload below)"
            value={profile.heroImage}
            onChange={(v) => onChange({ ...profile, heroImage: v })}
            placeholder="https://… or /uploads/…"
          />

          <div className="flex items-center gap-4">
            <input
              ref={fileInput}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
              hidden
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleUpload(f);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              disabled={uploading}
              className="h-10 rounded-full px-5 transition-colors duration-300"
              style={{
                fontSize: 13,
                fontWeight: 500,
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.10)',
                color: 'rgba(255,255,255,0.90)',
                transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              {uploading ? 'Uploading…' : 'Upload image'}
            </button>
            {uploadErr ? (
              <span className="font-mono text-w-70" style={{ fontSize: 11, letterSpacing: '0.1em' }}>
                {uploadErr.toUpperCase()}
              </span>
            ) : null}
          </div>
        </div>
      </Section>

      <Section title="Social glyphs">
        {profile.socials.map((s, idx) => (
          <div key={s.id} className="flex items-end gap-3">
            <label className="flex flex-1 flex-col gap-1.5">
              <span
                className="font-mono text-w-40 uppercase"
                style={{ fontSize: 10, letterSpacing: '0.2em' }}
              >
                Kind
              </span>
              <select
                value={s.kind}
                onChange={(e) => updateSocial(idx, { kind: e.target.value as SocialKind })}
                className="bg-ink text-white outline-none"
                style={{
                  fontSize: 14,
                  padding: '10px 0',
                  borderBottom: '1px solid rgba(255,255,255,0.20)',
                }}
              >
                {SOCIAL_KINDS.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </label>
            <div className="flex-[3]">
              <TextField
                label="URL"
                value={s.url}
                onChange={(v) => updateSocial(idx, { url: v })}
                placeholder="https://…"
              />
            </div>
            <button
              type="button"
              onClick={() => removeSocial(idx)}
              className="font-mono text-w-40 hover:text-w-100 transition-colors duration-300 pb-2"
              style={{ fontSize: 11, letterSpacing: '0.2em', textTransform: 'uppercase' }}
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={addSocial}
          className="self-start font-mono text-w-70 hover:text-w-100 transition-colors duration-300"
          style={{ fontSize: 11, letterSpacing: '0.2em', textTransform: 'uppercase' }}
        >
          + Add social
        </button>
      </Section>

      <Section title="Footer line">
        <div className="grid grid-cols-3 gap-4">
          <TextField
            label="Left"
            value={profile.footerLeft}
            onChange={(v) => onChange({ ...profile, footerLeft: v })}
          />
          <TextField
            label="Center"
            value={profile.footerCenter}
            onChange={(v) => onChange({ ...profile, footerCenter: v })}
          />
          <TextField
            label="Right"
            value={profile.footerRight}
            onChange={(v) => onChange({ ...profile, footerRight: v })}
          />
        </div>
      </Section>

      <SaveBar saving={saving} msg={msg} onSave={onSave} />
    </>
  );
}

function LinksEditor({
  links,
  onChange,
  onSave,
  saving,
  msg,
}: {
  links: LinkItem[];
  onChange: (l: LinkItem[]) => void;
  onSave: () => void;
  saving: boolean;
  msg: string | null;
}) {
  function update(idx: number, patch: Partial<LinkItem>) {
    const next = [...links];
    next[idx] = { ...next[idx], ...patch };
    if (patch.featured) {
      // Only one featured at a time.
      for (let i = 0; i < next.length; i++) {
        if (i !== idx) next[i] = { ...next[i], featured: false };
      }
    }
    onChange(next);
  }

  function move(idx: number, dir: -1 | 1) {
    const j = idx + dir;
    if (j < 0 || j >= links.length) return;
    const next = [...links];
    [next[idx], next[j]] = [next[j], next[idx]];
    next.forEach((l, i) => (l.order = i));
    onChange(next);
  }

  function add() {
    onChange([
      ...links,
      {
        id: `l${Date.now()}`,
        title: 'New link',
        url: 'https://',
        enabled: true,
        featured: false,
        order: links.length,
      },
    ]);
  }

  function remove(idx: number) {
    const next = links.filter((_, i) => i !== idx);
    next.forEach((l, i) => (l.order = i));
    onChange(next);
  }

  return (
    <>
      <Section title="Links">
        {links.map((l, idx) => (
          <div
            key={l.id}
            className="rounded-2xl p-5"
            style={{
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.08)',
            }}
          >
            <div className="grid grid-cols-2 gap-4">
              <TextField
                label="Title"
                value={l.title}
                onChange={(v) => update(idx, { title: v })}
              />
              <TextField label="URL" value={l.url} onChange={(v) => update(idx, { url: v })} />
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Toggle
                label="Enabled"
                checked={l.enabled}
                onChange={(v) => update(idx, { enabled: v })}
              />
              <Toggle
                label="Featured"
                checked={l.featured}
                onChange={(v) => update(idx, { featured: v })}
              />
              <div className="flex-1" />
              <RowActions
                onUp={() => move(idx, -1)}
                onDown={() => move(idx, 1)}
                onRemove={() => remove(idx)}
                first={idx === 0}
                last={idx === links.length - 1}
              />
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={add}
          className="self-start font-mono text-w-70 hover:text-w-100 transition-colors duration-300"
          style={{ fontSize: 11, letterSpacing: '0.2em', textTransform: 'uppercase' }}
        >
          + Add link
        </button>
      </Section>
      <SaveBar saving={saving} msg={msg} onSave={onSave} />
    </>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex items-center gap-2"
    >
      <span
        className="block h-4 w-7 rounded-full transition-colors duration-300"
        style={{
          background: checked ? '#fff' : 'rgba(255,255,255,0.12)',
          transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <span
          className="block h-3 w-3 rounded-full bg-ink transition-transform duration-300"
          style={{
            transform: `translate(${checked ? 14 : 2}px, 2px)`,
            transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
            background: checked ? '#0a0a0a' : '#777',
          }}
        />
      </span>
      <span
        className="font-mono uppercase"
        style={{
          fontSize: 10,
          letterSpacing: '0.2em',
          color: checked ? 'rgba(255,255,255,1)' : 'rgba(255,255,255,0.40)',
        }}
      >
        {label}
      </span>
    </button>
  );
}

function RowActions({
  onUp,
  onDown,
  onRemove,
  first,
  last,
}: {
  onUp: () => void;
  onDown: () => void;
  onRemove: () => void;
  first: boolean;
  last: boolean;
}) {
  const cls = 'font-mono text-w-40 hover:text-w-100 transition-colors duration-300 disabled:opacity-30';
  const sty = { fontSize: 11, letterSpacing: '0.2em', textTransform: 'uppercase' as const };
  return (
    <div className="flex items-center gap-3">
      <button type="button" onClick={onUp} disabled={first} className={cls} style={sty}>
        ↑ Up
      </button>
      <button type="button" onClick={onDown} disabled={last} className={cls} style={sty}>
        ↓ Down
      </button>
      <button type="button" onClick={onRemove} className={cls} style={sty}>
        Remove
      </button>
    </div>
  );
}

function SettingsEditor({
  profile,
  onChange,
  onSave,
  saving,
  msg,
}: {
  profile: ProfileData;
  onChange: (p: ProfileData) => void;
  onSave: () => void;
  saving: boolean;
  msg: string | null;
}) {
  return (
    <>
      <Section title="Layout">
        <div className="flex gap-3">
          {(['list', 'pills'] as const).map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => onChange({ ...profile, layout: opt })}
              className="rounded-2xl px-6 py-4 text-left transition-colors duration-300"
              style={{
                background: profile.layout === opt ? 'rgba(255,255,255,0.06)' : 'transparent',
                border:
                  profile.layout === opt
                    ? '1px solid rgba(255,255,255,0.40)'
                    : '1px solid rgba(255,255,255,0.10)',
                transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              <div
                className="font-mono uppercase"
                style={{ fontSize: 10, letterSpacing: '0.2em', color: 'rgba(255,255,255,0.40)' }}
              >
                {opt === 'list' ? 'Option B' : 'Option A'}
              </div>
              <div
                className="mt-1 text-w-100"
                style={{ fontSize: 16, fontWeight: 500, letterSpacing: '-0.01em' }}
              >
                {opt === 'list' ? 'Vertical list' : 'Horizontal pills'}
              </div>
              <div className="text-w-40 mt-1" style={{ fontSize: 12 }}>
                {opt === 'list'
                  ? 'Maximum restraint. Hotel menu energy.'
                  : 'Scrollable pills with one featured.'}
              </div>
            </button>
          ))}
        </div>
      </Section>

      <Section title="Google Analytics">
        <TextField
          label="GA4 Measurement ID"
          value={profile.gaId}
          onChange={(v) => onChange({ ...profile, gaId: v })}
          placeholder="G-XXXXXXXXXX"
        />
        <p className="text-w-40" style={{ fontSize: 12 }}>
          Leave blank to disable. Click events also fire as <code>link_click</code> with{' '}
          <code>link_id</code>, <code>link_title</code>, <code>link_url</code> when GA is active.
        </p>
      </Section>

      <SaveBar saving={saving} msg={msg} onSave={onSave} />
    </>
  );
}

function AnalyticsPanel() {
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/analytics');
        const json = (await res.json()) as AnalyticsResponse;
        if (!cancelled) setData(json);
      } catch {
        if (!cancelled) setErr('Failed to load');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const sorted = useMemo(
    () => (data ? [...data.perLink].sort((a, b) => b.total - a.total) : []),
    [data],
  );

  if (err) return <div className="text-w-70">{err}</div>;
  if (!data) return <div className="text-w-40">Loading…</div>;

  return (
    <>
      <Section title="Totals">
        <div className="grid grid-cols-3 gap-3">
          <Stat label="All time" value={data.totals.all} />
          <Stat label="Last 30d" value={data.totals.last30} />
          <Stat label="Last 7d" value={data.totals.last7} />
        </div>
      </Section>

      <Section title="Per link">
        <div
          className="rounded-2xl"
          style={{ border: '1px solid rgba(255,255,255,0.08)', overflow: 'hidden' }}
        >
          <div
            className="grid"
            style={{
              gridTemplateColumns: '1fr 80px 80px 80px',
              padding: '12px 16px',
              background: 'rgba(255,255,255,0.03)',
              fontFamily: 'var(--font-mono)',
              fontSize: 10,
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: 'rgba(255,255,255,0.40)',
            }}
          >
            <div>Title</div>
            <div className="text-right">7d</div>
            <div className="text-right">30d</div>
            <div className="text-right">All</div>
          </div>
          {sorted.length === 0 ? (
            <div className="text-w-40 px-4 py-6" style={{ fontSize: 13 }}>
              No clicks yet.
            </div>
          ) : (
            sorted.map((row) => (
              <div
                key={row.id}
                className="grid"
                style={{
                  gridTemplateColumns: '1fr 80px 80px 80px',
                  padding: '14px 16px',
                  borderTop: '1px solid rgba(255,255,255,0.06)',
                  fontSize: 14,
                }}
              >
                <div className="truncate text-w-100">{row.title}</div>
                <div className="text-right text-w-70">{row.last7}</div>
                <div className="text-right text-w-70">{row.last30}</div>
                <div className="text-right text-w-100">{row.total}</div>
              </div>
            ))
          )}
        </div>
      </Section>
    </>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div
      className="rounded-2xl p-5"
      style={{
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.08)',
      }}
    >
      <div
        className="font-mono uppercase text-w-40"
        style={{ fontSize: 10, letterSpacing: '0.2em' }}
      >
        {label}
      </div>
      <div
        className="mt-2 text-w-100"
        style={{ fontSize: 32, fontWeight: 500, letterSpacing: '-0.02em' }}
      >
        {value}
      </div>
    </div>
  );
}
