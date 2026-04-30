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
  id: string;
  name: string;
  role: string;
  hero_image: string;
  location_tag: string;
  socials: SocialLink[];
  footer_left: string;
  footer_center: string;
  footer_right: string;
  ga_id: string;
  layout: 'list' | 'pills';
}

export interface LinkItem {
  id: string;
  title: string;
  url: string;
  enabled: boolean;
  featured: boolean;
  position: number;
}

export const SOCIAL_KINDS: SocialKind[] = [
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
