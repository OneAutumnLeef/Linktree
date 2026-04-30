import { Hero } from '@/components/Hero';
import { LinkRow } from '@/components/LinkRow';
import { SocialGlyph } from '@/components/SocialGlyph';
import { getLinks, getProfile } from '@/lib/storage';

export const dynamic = 'force-dynamic';

export default async function Page() {
  const profile = await getProfile();
  const links = (await getLinks()).filter((l) => l.enabled);

  const isPills = profile.layout === 'pills';

  return (
    <main className="device-frame relative flex min-h-[100dvh] flex-col bg-ink">
      <Hero src={profile.heroImage} alt={profile.name} locationTag={profile.locationTag} />

      {/* 48px breathing room — the design lives in this silence. */}
      <div aria-hidden className="h-12" />

      {/* NAME + ROLE BLOCK */}
      <section className="relative px-6">
        {/* The notebook margin mark — single designer flex moment. */}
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
          style={{
            marginTop: 8,
            fontSize: 13,
            fontWeight: 400,
            lineHeight: 1.4,
          }}
        >
          {profile.role}
        </p>
      </section>

      {/* SOCIAL ICON ROW */}
      <section className="px-6" style={{ marginTop: 28, marginBottom: 28 }}>
        <div className="flex items-center" style={{ gap: 32 }}>
          {profile.socials.map((s) => (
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

      {/* LINKS — vertical list (Option B) or horizontal pill rail (Option A) */}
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
          {/* trailing spacer so the last pill cuts into the edge softly */}
          <div aria-hidden className="shrink-0" style={{ width: 8 }} />
        </section>
      ) : (
        <section className="flex flex-col">
          {/* Top rule under the social row */}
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

      {/* FOOTER */}
      <div className="flex-1" />
      <footer
        className="font-mono text-w-30 text-center"
        style={{ fontSize: 10, paddingBottom: 32, paddingTop: 32, letterSpacing: '0.06em' }}
      >
        {profile.footerLeft} <span className="px-1">·</span> {profile.footerCenter}{' '}
        <span className="px-1">·</span> {profile.footerRight}
      </footer>
    </main>
  );
}
