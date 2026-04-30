import { useEffect, useState } from 'react';
import { Hero } from '@/components/Hero';
import { LinkRow } from '@/components/LinkRow';
import { SocialGlyph } from '@/components/SocialGlyph';
import { fetchLinks, fetchProfile } from '@/lib/data';
import type { LinkItem, ProfileData } from '@/lib/types';

export function Home() {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [p, l] = await Promise.all([fetchProfile(), fetchLinks()]);
      if (cancelled) return;
      setProfile(p);
      setLinks(l.filter((x) => x.enabled));
      setLoaded(true);
      document.title = p.name;
      if (p.ga_id) injectGA(p.ga_id);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!loaded || !profile) {
    return <main className="device-frame relative min-h-[100dvh] bg-ink" />;
  }

  const isPills = profile.layout === 'pills';

  return (
    <main className="device-frame relative flex min-h-[100dvh] flex-col bg-ink">
      <Hero src={profile.hero_image} alt={profile.name} locationTag={profile.location_tag} />

      <div aria-hidden className="h-12" />

      <section className="relative px-6">
        <span
          aria-hidden
          className="absolute"
          style={{
            left: 12,
            top: 8,
            width: 1,
            height: 24,
            background: 'rgba(255,255,255,0.40)',
          }}
        />
        <h1
          className="text-w-100"
          style={{
            fontSize: 32,
            fontWeight: 500,
            letterSpacing: '-0.02em',
            lineHeight: 1.05,
          }}
        >
          {profile.name}
        </h1>
        <p
          className="text-w-70"
          style={{ marginTop: 8, fontSize: 13, fontWeight: 400, lineHeight: 1.4 }}
        >
          {profile.role}
        </p>
      </section>

      <section className="px-6" style={{ marginTop: 28, marginBottom: 28 }}>
        <div className="flex items-center" style={{ gap: 32 }}>
          {(profile.socials ?? []).map((s) => (
            <a
              key={s.id}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={s.kind}
              className="text-w-70 transition-opacity duration-300 hover:opacity-100"
              style={{ transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)' }}
            >
              <SocialGlyph kind={s.kind} size={22} />
            </a>
          ))}
        </div>
      </section>

      {isPills ? (
        <section
          className="no-scrollbar flex gap-2 overflow-x-auto"
          style={{ paddingLeft: 24, paddingRight: 24 }}
        >
          {links.map((l) => (
            <LinkRow
              key={l.id}
              id={l.id}
              title={l.title}
              url={l.url}
              variant="pill"
              featured={l.featured}
            />
          ))}
          <div aria-hidden className="shrink-0" style={{ width: 8 }} />
        </section>
      ) : (
        <section className="flex flex-col">
          <div className="divider-line h-px w-full" />
          {links.map((l, idx) => (
            <div key={l.id}>
              <LinkRow id={l.id} title={l.title} url={l.url} variant="list" featured={l.featured} />
              {idx < links.length - 1 ? <div className="divider-line h-px w-full" /> : null}
            </div>
          ))}
          <div className="divider-line h-px w-full" />
        </section>
      )}

      <div className="flex-1" />
      <footer
        className="font-mono text-w-30 text-center"
        style={{ fontSize: 10, paddingBottom: 32, paddingTop: 32, letterSpacing: '0.06em' }}
      >
        {profile.footer_left} <span className="px-1">·</span> {profile.footer_center}{' '}
        <span className="px-1">·</span> {profile.footer_right}
      </footer>
    </main>
  );
}

function injectGA(id: string) {
  if (document.querySelector(`script[data-ga="${id}"]`)) return;
  const s1 = document.createElement('script');
  s1.async = true;
  s1.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
  s1.dataset.ga = id;
  document.head.appendChild(s1);
  const s2 = document.createElement('script');
  s2.dataset.ga = id;
  s2.text = `window.dataLayer = window.dataLayer || [];function gtag(){dataLayer.push(arguments);}gtag('js', new Date());gtag('config','${id}',{send_page_view:true});window.__gtag = gtag;`;
  document.head.appendChild(s2);
}
