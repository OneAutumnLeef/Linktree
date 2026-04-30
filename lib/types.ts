export type SocialKind =
  | 'instagram'
  | 'twitter'
  | 'github'
  | 'linkedin'
  | 'youtube'
  | 'spotify'
  | 'dribbble'
  | 'mail'
  | 'website';

export interface SocialLink {
  id: string;
  kind: SocialKind;
  url: string;
}

export interface ProfileData {
  name: string;
  role: string;
  heroImage: string;
  locationTag: string;
  socials: SocialLink[];
  footerLeft: string;
  footerCenter: string;
  footerRight: string;
  gaId: string;
  layout: 'list' | 'pills';
}

export interface LinkItem {
  id: string;
  title: string;
  url: string;
  enabled: boolean;
  featured: boolean;
  order: number;
}

export interface ClickEvent {
  id: string;
  linkId: string;
  ts: number;
  ua?: string;
  ref?: string;
}

export interface ClicksFile {
  events: ClickEvent[];
}
