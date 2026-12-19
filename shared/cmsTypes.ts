export interface EmblemCalibration {
  x: number;
  y: number;
  width: number;
  rotate: number;
  rotateY: number;
  skewY: number;
}

export interface NavLinkItem {
  id: string;
  num: string;
  label: string;
  href: string;
}

export interface MarqueeItem {
  id: string;
  text: string;
  outline: boolean;
}

export interface ConceptTile {
  id: string;
  title: string;
  description: string;
}

export interface SwapEmblemItem {
  id: string;
  key: string;
  name: string;
  sub: string;
  accent: string;
}

export interface LaunchProduct {
  id: string;
  num: string;
  title: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  ribbon: string;
  waitlistInterest: string;
  ctaLabel: string;
}

export interface HowItWorksStep {
  id: string;
  num: string;
  title: string;
  description: string;
}

export interface SocialLinks {
  instagram: string;
  tiktok: string;
  x: string;
}

export interface SiteContent {
  brand: {
    siteName: string;
    metaTitle: string;
    metaDescription: string;
    bannerLogoUrl: string;
    bannerLogoHeight: number;
    bannerLogoHeightMobile: number;
    footerLogoUrl: string;
    preloaderLogoUrl: string;
    preloaderTagline: string;
    contactEmail: string;
    copyrightText: string;
    howItWorksVideoUrl: string;
    autoPopupEnabled: boolean;
    autoPopupDelaySec: number;
  };
  navigation: {
    links: NavLinkItem[];
    ctaLabel: string;
  };
  hero: {
    comingSoonLabel: string;
    headlineLine1: string;
    headlineLine2: string;
    headlineLine3: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    cornerTag: string;
    imageUrl: string;
    imageAlt: string;
    emblemCalibration: EmblemCalibration;
  };
  marquee: MarqueeItem[];
  concept: {
    eyebrow: string;
    watermark: string;
    statementBefore: string;
    statementAccent: string;
    statementAfter: string;
    imageUrl: string;
    imageAlt: string;
    tiles: ConceptTile[];
  };
  swap: {
    eyebrow: string;
    headingSolid: string;
    headingOutline: string;
    capImageUrl: string;
    capImageAlt: string;
    tickerText: string;
    emblems: SwapEmblemItem[];
    emblemCalibration: EmblemCalibration;
  };
  launching: {
    eyebrow: string;
    heading: string;
    description: string;
    products: LaunchProduct[];
  };
  howItWorks: {
    eyebrow: string;
    heading: string;
    story: string;
    imageUrl: string;
    imageAlt: string;
    steps: HowItWorksStep[];
  };
  waitlist: {
    eyebrow: string;
    heading: string;
    subtitle: string;
    modalTitle: string;
    modalSubtitle: string;
    submitLabel: string;
    privacyNote: string;
    successHeading: string;
    successCopy: string;
    interests: string[];
  };
  footer: {
    tagline: string;
    social: SocialLinks;
  };
}

export type WaitlistStatus = 'new' | 'contacted' | 'vip';

export interface WaitlistSubmission {
  id: string;
  name: string;
  email: string;
  interest: string;
  source: 'inline' | 'modal' | 'manual';
  status: WaitlistStatus;
  notes: string;
  createdAt: string;
}

export interface MediaAsset {
  id: string;
  name: string;
  url: string;
  source: 'uploaded' | 'site';
  sizeBytes?: number;
  mimeType?: string;
  createdAt?: string;
}

export interface CmsMetadata {
  version: number;
  updatedAt: string;
}

export const DEFAULT_SITE_CONTENT: SiteContent = {
  brand: {
    siteName: 'SlapTite',
    metaTitle: 'SlapTite | Interchangeable Magnetic Emblem Caps: Coming Soon',
    metaDescription:
      'SlapTite is launching soon: ball caps and snapbacks with interchangeable magnetic emblems. Our headwear lets you switch up logos because your style should always stay flexible.',
    bannerLogoUrl: '/assets/aistudio/Gemini_Generated_Image_7d7c0a7ae00280cb_ed29bfa3.png',
    bannerLogoHeight: 86,
    bannerLogoHeightMobile: 52,
    footerLogoUrl: 'logofile.png',
    preloaderLogoUrl: 'logofile.png',
    preloaderTagline: 'INTERCHANGEABLE MAGNETIC EMBLEMS',
    contactEmail: 'info@slaptite.com',
    copyrightText: '© SlapTite. All rights reserved.',
    howItWorksVideoUrl: '',
    autoPopupEnabled: true,
    autoPopupDelaySec: 5,
  },
  navigation: {
    links: [
      { id: 'nav-concept', num: '01', label: 'Concept', href: '#the-concept' },
      { id: 'nav-swap', num: '02', label: 'The Swap', href: '#the-swap' },
      { id: 'nav-launching', num: '03', label: 'Launching', href: '#whats-launching' },
    ],
    ctaLabel: 'Join the Waitlist',
  },
  hero: {
    comingSoonLabel: 'Coming Soon',
    headlineLine1: 'YOUR CAP.',
    headlineLine2: 'YOUR LOGO.',
    headlineLine3: 'SWAP IT ANYTIME.',
    subtitle:
      'Our headwear lets you switch up logos because your style should always stay flexible.',
    primaryCta: 'Get Early Access',
    secondaryCta: 'Watch it work',
    cornerTag: 'Interchangeable Magnetic Emblems',
    imageUrl: '/assets/aistudio/Gemini_Generated_Image_fa247780932f86d8__1__0a08e7a6.jpeg',
    imageAlt:
      'SlapTite front-facing structured black snapback cap on a clean studio backdrop ready for an interchangeable magnetic emblem',
    emblemCalibration: { x: 69.2, y: 44.6, width: 12.2, rotate: 0, rotateY: 0, skewY: 0 },
  },
  marquee: [
    { id: 'mq-1', text: 'INTERCHANGEABLE', outline: false },
    { id: 'mq-2', text: 'MAGNETIC', outline: true },
    { id: 'mq-3', text: 'YOUR LOGO', outline: false },
    { id: 'mq-4', text: 'YOUR STYLE', outline: true },
    { id: 'mq-5', text: 'SWAP ANYTIME', outline: false },
  ],
  concept: {
    eyebrow: '01 / THE CONCEPT',
    watermark: 'SLAP',
    statementBefore: 'One cap. Endless identities. SlapTite uses hidden magnets so your emblem ',
    statementAccent: 'slaps on, pulls off,',
    statementAfter: ' and never gets in the way of your style.',
    imageUrl: 'concept-slap.jpg',
    imageAlt:
      'Hand placing a rigid geometric SlapTite magnetic emblem onto the front panel of a black cap',
    tiles: [
      {
        id: 'tile-1',
        title: 'SLAPS ON',
        description: 'Seats crisp and flush onto the front crown in one quick snap.',
      },
      {
        id: 'tile-2',
        title: 'PULLS OFF',
        description: 'Lifts clean from the crown with zero residue or wear.',
      },
      {
        id: 'tile-3',
        title: 'SWAPS ANYTIME',
        description: 'Change your look in seconds while keeping the same favorite cap.',
      },
    ],
  },
  swap: {
    eyebrow: '02 / THE SWAP',
    headingSolid: 'SLAP IT ON.',
    headingOutline: 'PULL IT OFF.',
    capImageUrl: 'cap-base.jpg',
    capImageAlt:
      'Structured black SlapTite snapback cap ready for interchangeable magnetic emblem badges',
    tickerText: 'HIDDEN MAGNETIC SYSTEM • ZERO ADHESIVE • INTERCHANGEABLE BADGES • CAPS ONLY •',
    emblems: [
      {
        id: 'shield',
        key: 'SHIELD',
        name: 'THE SHIELD',
        sub: 'Beveled red, white, and charcoal crest emblem',
        accent: '#E8334A',
      },
      {
        id: 'hexagon',
        key: 'HEXAGON',
        name: 'THE HEXAGON',
        sub: 'Faceted geometric cube emblem in gold, white, and red',
        accent: '#C9CED6',
      },
      {
        id: 'circle',
        key: 'CIRCLE',
        name: 'THE CIRCLE',
        sub: 'Layered round target emblem in bone, red, and charcoal',
        accent: '#C8A44D',
      },
    ],
    emblemCalibration: { x: 49.9, y: 45.8, width: 19, rotate: 0, rotateY: 0, skewY: 0 },
  },
  launching: {
    eyebrow: "03 / WHAT'S LAUNCHING",
    heading: 'THE FIRST DROP.',
    description:
      'Built exclusively for ball caps and snapbacks with rigid, interchangeable magnetic emblems.',
    products: [
      {
        id: 'prod-1',
        num: '01',
        title: 'Ball Caps with Removable Logos',
        description:
          'Clean structured crown engineered with hidden magnetic backing so any badge seats flush up front.',
        imageUrl: 'hero-product.jpg',
        imageAlt:
          'SlapTite structured black ball cap wearing a crisp geometric red, bone, and charcoal magnetic emblem',
        ribbon: 'HERO PRODUCT',
        waitlistInterest: 'Ball Caps',
        ctaLabel: 'Notify me',
      },
      {
        id: 'prod-2',
        num: '02',
        title: 'Snapback Caps',
        description:
          'Flat-brim snapback silhouettes built for everyday street rotation and quick emblem changes.',
        imageUrl: 'lifestyle-street.jpg',
        imageAlt: 'Man in white hoodie wearing a navy SlapTite snapback cap against urban concrete',
        ribbon: '',
        waitlistInterest: 'Snapback Caps',
        ctaLabel: 'Notify me',
      },
      {
        id: 'prod-3',
        num: '03',
        title: 'Interchangeable Emblems & Custom Logos',
        description:
          'Sharp beveled emblem badges ready to slap on solo, collect in sets, or build around your own logo.',
        imageUrl: 'emblems-flatlay.jpg',
        imageAlt:
          'Collection of slim rigid flat-faced magnetic emblem badges arranged beside a black cap and a white cap',
        ribbon: '',
        waitlistInterest: 'Custom Emblems',
        ctaLabel: 'Notify me',
      },
    ],
  },
  howItWorks: {
    eyebrow: '04 / HOW IT WORKS',
    heading: 'THREE MOVES.',
    story:
      'Our headwear lets you switch up logos because your style should always stay flexible.',
    imageUrl: 'swap-detail.jpg',
    imageAlt:
      'Hand lifting a crisp hexagon magnetic emblem badge cleanly away from a navy SlapTite cap',
    steps: [
      {
        id: 'step-1',
        num: '01',
        title: 'Pick a Cap',
        description: 'Start with a structured SlapTite ball cap or snapback in your daily fit.',
      },
      {
        id: 'step-2',
        num: '02',
        title: 'Choose Your Emblem',
        description: 'Grab an interchangeable rigid emblem badge or bring a custom crew logo.',
      },
      {
        id: 'step-3',
        num: '03',
        title: 'Slap It On',
        description:
          'Let hidden magnets lock the badge flat in place, then swap whenever your day shifts.',
      },
    ],
  },
  waitlist: {
    eyebrow: '05 / EARLY ACCESS',
    heading: 'BE FIRST IN LINE.',
    subtitle:
      "Join the launch list and we'll email you the moment SlapTite ball caps, snapbacks, and magnetic emblems drop.",
    modalTitle: 'BE FIRST IN LINE.',
    modalSubtitle: "Join the waitlist and we'll notify you the moment SlapTite launches.",
    submitLabel: 'Notify Me',
    privacyNote: 'No spam — just one launch email. Unsubscribe anytime.',
    successHeading: "YOU'RE ON THE LIST!",
    successCopy: "You're on the list! We'll email you at launch.",
    interests: [
      'Snapback Caps',
      'Ball Caps',
      'Custom Emblems',
      'Team/Corporate Orders',
      'Gifts',
    ],
  },
  footer: {
    tagline: 'Interchangeable Magnetic Emblems — Caps Only.',
    social: {
      instagram: 'https://instagram.com',
      tiktok: 'https://tiktok.com',
      x: 'https://x.com',
    },
  },
};

function clampStr(value: unknown, fallback: string, maxLen: number): string {
  if (typeof value !== 'string') return fallback;
  return value.trim().slice(0, maxLen);
}

function clampNum(value: unknown, fallback: number, min: number, max: number): number {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n * 100) / 100));
}

function clampBool(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

export function sanitizeUrl(raw: unknown, fallback = ''): string {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.length > 1000) return fallback;
  // Allow relative paths (e.g. /assets/..., concept-slap.jpg) and hash anchors (#section)
  if (trimmed.startsWith('#')) {
    return /^#[a-zA-Z0-9_-]+$/.test(trimmed) ? trimmed : fallback;
  }
  if (/^[a-zA-Z0-9._-]+(\/[a-zA-Z0-9._-]+)*$/.test(trimmed) && !trimmed.includes('..')) {
    return trimmed;
  }
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed.includes('..') ? fallback : trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function sanitizeEmail(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const email = raw.trim().toLowerCase();
  if (email.length > 254) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return null;
  return email;
}

export function sanitizeColor(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  return /^#[0-9a-fA-F]{6}$/.test(trimmed) ? trimmed : fallback;
}

function sanitizeCalibration(raw: unknown, fallback: EmblemCalibration): EmblemCalibration {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  return {
    x: clampNum(obj.x, fallback.x, 5, 95),
    y: clampNum(obj.y, fallback.y, 5, 95),
    width: clampNum(obj.width, fallback.width, 4, 45),
    rotate: clampNum(obj.rotate, fallback.rotate, -45, 45),
    rotateY: clampNum(obj.rotateY, fallback.rotateY, -60, 60),
    skewY: clampNum(obj.skewY, fallback.skewY, -30, 30),
  };
}

export function sanitizeSiteContent(raw: unknown): SiteContent {
  const d = DEFAULT_SITE_CONTENT;
  const input = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const brandIn = (input.brand && typeof input.brand === 'object' ? input.brand : {}) as Record<string, unknown>;
  const navIn = (input.navigation && typeof input.navigation === 'object' ? input.navigation : {}) as Record<string, unknown>;
  const heroIn = (input.hero && typeof input.hero === 'object' ? input.hero : {}) as Record<string, unknown>;
  const conceptIn = (input.concept && typeof input.concept === 'object' ? input.concept : {}) as Record<string, unknown>;
  const swapIn = (input.swap && typeof input.swap === 'object' ? input.swap : {}) as Record<string, unknown>;
  const launchingIn = (input.launching && typeof input.launching === 'object' ? input.launching : {}) as Record<string, unknown>;
  const howIn = (input.howItWorks && typeof input.howItWorks === 'object' ? input.howItWorks : {}) as Record<string, unknown>;
  const waitlistIn = (input.waitlist && typeof input.waitlist === 'object' ? input.waitlist : {}) as Record<string, unknown>;
  const footerIn = (input.footer && typeof input.footer === 'object' ? input.footer : {}) as Record<string, unknown>;
  const socialIn = (footerIn.social && typeof footerIn.social === 'object' ? footerIn.social : {}) as Record<string, unknown>;

  const navLinksRaw = Array.isArray(navIn.links) ? navIn.links.slice(0, 6) : d.navigation.links;
  const navLinks: NavLinkItem[] = navLinksRaw
    .map((item, idx) => {
      const o = item && typeof item === 'object' ? (item as Record<string, unknown>) : {};
      const label = clampStr(o.label, '', 32);
      if (!label) return null;
      return {
        id: clampStr(o.id, `nav-${idx + 1}`, 40) || `nav-${idx + 1}`,
        num: clampStr(o.num, `0${idx + 1}`, 6),
        label,
        href: sanitizeUrl(o.href, '#hero') || '#hero',
      };
    })
    .filter((v): v is NavLinkItem => v !== null);

  const marqueeRaw = Array.isArray(input.marquee) ? input.marquee.slice(0, 12) : d.marquee;
  const marquee: MarqueeItem[] = marqueeRaw
    .map((item, idx) => {
      const o = item && typeof item === 'object' ? (item as Record<string, unknown>) : {};
      const text = clampStr(o.text, '', 40);
      if (!text) return null;
      return {
        id: clampStr(o.id, `mq-${idx + 1}`, 40) || `mq-${idx + 1}`,
        text,
        outline: clampBool(o.outline, idx % 2 === 1),
      };
    })
    .filter((v): v is MarqueeItem => v !== null);

  const tilesRaw = Array.isArray(conceptIn.tiles) ? conceptIn.tiles.slice(0, 6) : d.concept.tiles;
  const tiles: ConceptTile[] = tilesRaw.map((item, idx) => {
    const o = item && typeof item === 'object' ? (item as Record<string, unknown>) : {};
    const fb = d.concept.tiles[idx] || { id: `tile-${idx + 1}`, title: 'FEATURE', description: '' };
    return {
      id: clampStr(o.id, fb.id, 40) || fb.id,
      title: clampStr(o.title, fb.title, 40),
      description: clampStr(o.description, fb.description, 220),
    };
  });

  const emblemsRaw = Array.isArray(swapIn.emblems) ? swapIn.emblems.slice(0, 3) : d.swap.emblems;
  const emblems: SwapEmblemItem[] = [0, 1, 2].map((idx) => {
    const o = emblemsRaw[idx] && typeof emblemsRaw[idx] === 'object' ? (emblemsRaw[idx] as Record<string, unknown>) : {};
    const fb = d.swap.emblems[idx];
    return {
      id: fb.id,
      key: clampStr(o.key, fb.key, 20) || fb.key,
      name: clampStr(o.name, fb.name, 40) || fb.name,
      sub: clampStr(o.sub, fb.sub, 140),
      accent: sanitizeColor(o.accent, fb.accent),
    };
  });

  const productsRaw = Array.isArray(launchingIn.products)
    ? launchingIn.products.slice(0, 12)
    : d.launching.products;
  const products: LaunchProduct[] = productsRaw.map((item, idx) => {
    const o = item && typeof item === 'object' ? (item as Record<string, unknown>) : {};
    const fb = d.launching.products[idx] || {
      id: `prod-${idx + 1}`,
      num: String(idx + 1).padStart(2, '0'),
      title: 'New Drop',
      description: '',
      imageUrl: 'hero-product.jpg',
      imageAlt: 'SlapTite product',
      ribbon: '',
      waitlistInterest: 'General Waitlist',
      ctaLabel: 'Notify me',
    };
    return {
      id: clampStr(o.id, fb.id, 40) || fb.id,
      num: clampStr(o.num, String(idx + 1).padStart(2, '0'), 6),
      title: clampStr(o.title, fb.title, 80),
      description: clampStr(o.description, fb.description, 320),
      imageUrl: sanitizeUrl(o.imageUrl, fb.imageUrl) || fb.imageUrl,
      imageAlt: clampStr(o.imageAlt, fb.imageAlt, 220),
      ribbon: clampStr(o.ribbon, '', 28),
      waitlistInterest: clampStr(o.waitlistInterest, fb.waitlistInterest, 60),
      ctaLabel: clampStr(o.ctaLabel, fb.ctaLabel, 32) || 'Notify me',
    };
  });

  const stepsRaw = Array.isArray(howIn.steps) ? howIn.steps.slice(0, 6) : d.howItWorks.steps;
  const steps: HowItWorksStep[] = stepsRaw.map((item, idx) => {
    const o = item && typeof item === 'object' ? (item as Record<string, unknown>) : {};
    const fb = d.howItWorks.steps[idx] || {
      id: `step-${idx + 1}`,
      num: String(idx + 1).padStart(2, '0'),
      title: 'Next Step',
      description: '',
    };
    return {
      id: clampStr(o.id, fb.id, 40) || fb.id,
      num: clampStr(o.num, String(idx + 1).padStart(2, '0'), 6),
      title: clampStr(o.title, fb.title, 60),
      description: clampStr(o.description, fb.description, 260),
    };
  });

  const interestsRaw = Array.isArray(waitlistIn.interests)
    ? waitlistIn.interests.slice(0, 12)
    : d.waitlist.interests;
  const interests = interestsRaw
    .map((v) => clampStr(v, '', 60))
    .filter((v) => v.length > 0);

  return {
    brand: {
      siteName: clampStr(brandIn.siteName, d.brand.siteName, 40) || d.brand.siteName,
      metaTitle: clampStr(brandIn.metaTitle, d.brand.metaTitle, 120) || d.brand.metaTitle,
      metaDescription: clampStr(brandIn.metaDescription, d.brand.metaDescription, 320),
      bannerLogoUrl: sanitizeUrl(brandIn.bannerLogoUrl, d.brand.bannerLogoUrl) || d.brand.bannerLogoUrl,
      bannerLogoHeight: clampNum(brandIn.bannerLogoHeight, d.brand.bannerLogoHeight, 36, 140),
      bannerLogoHeightMobile: clampNum(
        brandIn.bannerLogoHeightMobile,
        d.brand.bannerLogoHeightMobile,
        32,
        90
      ),
      footerLogoUrl: sanitizeUrl(brandIn.footerLogoUrl, d.brand.footerLogoUrl) || d.brand.footerLogoUrl,
      preloaderLogoUrl:
        sanitizeUrl(brandIn.preloaderLogoUrl, d.brand.preloaderLogoUrl) || d.brand.preloaderLogoUrl,
      preloaderTagline: clampStr(brandIn.preloaderTagline, d.brand.preloaderTagline, 80),
      contactEmail: sanitizeEmail(brandIn.contactEmail) || d.brand.contactEmail,
      copyrightText: clampStr(brandIn.copyrightText, d.brand.copyrightText, 120),
      howItWorksVideoUrl: sanitizeUrl(brandIn.howItWorksVideoUrl, ''),
      autoPopupEnabled: clampBool(brandIn.autoPopupEnabled, d.brand.autoPopupEnabled),
      autoPopupDelaySec: clampNum(brandIn.autoPopupDelaySec, d.brand.autoPopupDelaySec, 3, 60),
    },
    navigation: {
      links: navLinks.length ? navLinks : d.navigation.links,
      ctaLabel: clampStr(navIn.ctaLabel, d.navigation.ctaLabel, 32) || d.navigation.ctaLabel,
    },
    hero: {
      comingSoonLabel: clampStr(heroIn.comingSoonLabel, d.hero.comingSoonLabel, 48),
      headlineLine1: clampStr(heroIn.headlineLine1, d.hero.headlineLine1, 48),
      headlineLine2: clampStr(heroIn.headlineLine2, d.hero.headlineLine2, 48),
      headlineLine3: clampStr(heroIn.headlineLine3, d.hero.headlineLine3, 48),
      subtitle: clampStr(heroIn.subtitle, d.hero.subtitle, 240),
      primaryCta: clampStr(heroIn.primaryCta, d.hero.primaryCta, 36),
      secondaryCta: clampStr(heroIn.secondaryCta, d.hero.secondaryCta, 36),
      cornerTag: clampStr(heroIn.cornerTag, d.hero.cornerTag, 80),
      imageUrl: sanitizeUrl(heroIn.imageUrl, d.hero.imageUrl) || d.hero.imageUrl,
      imageAlt: clampStr(heroIn.imageAlt, d.hero.imageAlt, 240),
      emblemCalibration: sanitizeCalibration(heroIn.emblemCalibration, d.hero.emblemCalibration),
    },
    marquee: marquee.length ? marquee : d.marquee,
    concept: {
      eyebrow: clampStr(conceptIn.eyebrow, d.concept.eyebrow, 48),
      watermark: clampStr(conceptIn.watermark, d.concept.watermark, 16),
      statementBefore: clampStr(conceptIn.statementBefore, d.concept.statementBefore, 220),
      statementAccent: clampStr(conceptIn.statementAccent, d.concept.statementAccent, 80),
      statementAfter: clampStr(conceptIn.statementAfter, d.concept.statementAfter, 220),
      imageUrl: sanitizeUrl(conceptIn.imageUrl, d.concept.imageUrl) || d.concept.imageUrl,
      imageAlt: clampStr(conceptIn.imageAlt, d.concept.imageAlt, 240),
      tiles: tiles.length ? tiles : d.concept.tiles,
    },
    swap: {
      eyebrow: clampStr(swapIn.eyebrow, d.swap.eyebrow, 48),
      headingSolid: clampStr(swapIn.headingSolid, d.swap.headingSolid, 48),
      headingOutline: clampStr(swapIn.headingOutline, d.swap.headingOutline, 48),
      capImageUrl: sanitizeUrl(swapIn.capImageUrl, d.swap.capImageUrl) || d.swap.capImageUrl,
      capImageAlt: clampStr(swapIn.capImageAlt, d.swap.capImageAlt, 240),
      tickerText: clampStr(swapIn.tickerText, d.swap.tickerText, 160),
      emblems,
      emblemCalibration: sanitizeCalibration(swapIn.emblemCalibration, d.swap.emblemCalibration),
    },
    launching: {
      eyebrow: clampStr(launchingIn.eyebrow, d.launching.eyebrow, 48),
      heading: clampStr(launchingIn.heading, d.launching.heading, 60),
      description: clampStr(launchingIn.description, d.launching.description, 260),
      products: products.length ? products : d.launching.products,
    },
    howItWorks: {
      eyebrow: clampStr(howIn.eyebrow, d.howItWorks.eyebrow, 48),
      heading: clampStr(howIn.heading, d.howItWorks.heading, 60),
      story: clampStr(howIn.story, d.howItWorks.story, 260),
      imageUrl: sanitizeUrl(howIn.imageUrl, d.howItWorks.imageUrl) || d.howItWorks.imageUrl,
      imageAlt: clampStr(howIn.imageAlt, d.howItWorks.imageAlt, 240),
      steps: steps.length ? steps : d.howItWorks.steps,
    },
    waitlist: {
      eyebrow: clampStr(waitlistIn.eyebrow, d.waitlist.eyebrow, 48),
      heading: clampStr(waitlistIn.heading, d.waitlist.heading, 60),
      subtitle: clampStr(waitlistIn.subtitle, d.waitlist.subtitle, 260),
      modalTitle: clampStr(waitlistIn.modalTitle, d.waitlist.modalTitle, 60),
      modalSubtitle: clampStr(waitlistIn.modalSubtitle, d.waitlist.modalSubtitle, 200),
      submitLabel: clampStr(waitlistIn.submitLabel, d.waitlist.submitLabel, 32),
      privacyNote: clampStr(waitlistIn.privacyNote, d.waitlist.privacyNote, 160),
      successHeading: clampStr(waitlistIn.successHeading, d.waitlist.successHeading, 60),
      successCopy: clampStr(waitlistIn.successCopy, d.waitlist.successCopy, 180),
      interests: interests.length ? interests : d.waitlist.interests,
    },
    footer: {
      tagline: clampStr(footerIn.tagline, d.footer.tagline, 140),
      social: {
        instagram: sanitizeUrl(socialIn.instagram, ''),
        tiktok: sanitizeUrl(socialIn.tiktok, ''),
        x: sanitizeUrl(socialIn.x, ''),
      },
    },
  };
}

export function detectImageExtension(buffer: Uint8Array): { ext: string; mime: string } | null {
  if (buffer.length < 12) return null;
  // PNG signature: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { ext: '.png', mime: 'image/png' };
  }
  // JPEG signature: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: '.jpg', mime: 'image/jpeg' };
  }
  // WEBP signature: RIFF....WEBP
  if (
    buffer[0] === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46 &&
    buffer[8] === 0x57 &&
    buffer[9] === 0x45 &&
    buffer[10] === 0x42 &&
    buffer[11] === 0x50
  ) {
    return { ext: '.webp', mime: 'image/webp' };
  }
  return null;
}

export function csvCell(value: unknown): string {
  const str = String(value ?? '');
  // Neutralize spreadsheet formula injection
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function buildWaitlistCsv(rows: WaitlistSubmission[]): string {
  const header = ['Name', 'Email', 'Interest', 'Status', 'Source', 'Notes', 'Submitted At'];
  const lines = [header.map(csvCell).join(',')];
  for (const r of rows) {
    lines.push(
      [r.name, r.email, r.interest, r.status, r.source, r.notes, r.createdAt]
        .map(csvCell)
        .join(',')
    );
  }
  return lines.join('\r\n');
}
