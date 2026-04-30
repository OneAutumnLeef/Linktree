import { promises as fs } from 'fs';
import path from 'path';
import type { ClickEvent, ClicksFile, LinkItem, ProfileData } from './types';

const DATA_DIR = path.join(process.cwd(), 'data');
const PROFILE_FILE = path.join(DATA_DIR, 'profile.json');
const LINKS_FILE = path.join(DATA_DIR, 'links.json');
const CLICKS_FILE = path.join(DATA_DIR, 'clicks.json');

const DEFAULT_PROFILE: ProfileData = {
  name: 'Your Name',
  role: 'Designer · Engineer · Wanderer',
  heroImage:
    'https://images.prismic.io/derajportfolio/afNzKcBOoF08xguR_IMG_4074.HEIC?auto=format,compress',
  locationTag: 'CHENNAI — 22:47',
  socials: [
    { id: 's1', kind: 'instagram', url: 'https://instagram.com/' },
    { id: 's2', kind: 'twitter', url: 'https://twitter.com/' },
    { id: 's3', kind: 'github', url: 'https://github.com/' },
    { id: 's4', kind: 'linkedin', url: 'https://linkedin.com/' },
    { id: 's5', kind: 'mail', url: 'mailto:hello@example.com' },
  ],
  footerLeft: '© 2026',
  footerCenter: 'v2.1',
  footerRight: 'CHENNAI',
  gaId: '',
  layout: 'list',
};

const DEFAULT_LINKS: LinkItem[] = [
  { id: 'l1', title: 'Selected works', url: 'https://example.com/work', enabled: true, featured: true, order: 0 },
  { id: 'l2', title: 'Field notes', url: 'https://example.com/notes', enabled: true, featured: false, order: 1 },
  { id: 'l3', title: 'Photography', url: 'https://example.com/photos', enabled: true, featured: false, order: 2 },
  { id: 'l4', title: 'Currently reading', url: 'https://example.com/reading', enabled: true, featured: false, order: 3 },
  { id: 'l5', title: 'Get in touch', url: 'mailto:hello@example.com', enabled: true, featured: false, order: 4 },
];

async function ensureDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    const raw = await fs.readFile(file, 'utf-8');
    return JSON.parse(raw) as T;
  } catch (err: unknown) {
    if ((err as NodeJS.ErrnoException)?.code === 'ENOENT') {
      await ensureDir();
      await fs.writeFile(file, JSON.stringify(fallback, null, 2), 'utf-8');
      return fallback;
    }
    throw err;
  }
}

async function writeJson(file: string, data: unknown): Promise<void> {
  await ensureDir();
  await fs.writeFile(file, JSON.stringify(data, null, 2), 'utf-8');
}

export async function getProfile(): Promise<ProfileData> {
  const stored = await readJson<Partial<ProfileData>>(PROFILE_FILE, DEFAULT_PROFILE);
  return { ...DEFAULT_PROFILE, ...stored };
}

export async function saveProfile(data: ProfileData): Promise<void> {
  await writeJson(PROFILE_FILE, data);
}

export async function getLinks(): Promise<LinkItem[]> {
  const items = await readJson<LinkItem[]>(LINKS_FILE, DEFAULT_LINKS);
  return [...items].sort((a, b) => a.order - b.order);
}

export async function saveLinks(items: LinkItem[]): Promise<void> {
  await writeJson(LINKS_FILE, items);
}

export async function recordClick(event: ClickEvent): Promise<void> {
  const file = await readJson<ClicksFile>(CLICKS_FILE, { events: [] });
  file.events.push(event);
  // Cap to last 10k to keep the file lean.
  if (file.events.length > 10000) {
    file.events = file.events.slice(-10000);
  }
  await writeJson(CLICKS_FILE, file);
}

export async function getClicks(): Promise<ClickEvent[]> {
  const file = await readJson<ClicksFile>(CLICKS_FILE, { events: [] });
  return file.events;
}
