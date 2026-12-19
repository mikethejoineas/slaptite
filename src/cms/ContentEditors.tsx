import { useRef, useState, type FormEvent } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2, Download, Upload, RotateCcw } from 'lucide-react';
import type { MediaAsset, SiteContent } from '../../shared/cmsTypes';
import { cmsApi } from './api';
import {
  CalibrationEditor,
  Field,
  ImagePickerField,
  inputClass,
  SectionPanel,
  TextArea,
  TextInput,
} from './CmsFields';

type ContentProps = {
  content: SiteContent;
  onChange: (next: SiteContent) => void;
  media: MediaAsset[];
  onMediaUploaded: (asset: MediaAsset) => void;
};

export function BrandEditor({ content, onChange, media, onMediaUploaded }: ContentProps) {
  const b = content.brand;
  const setBrand = (patch: Partial<SiteContent['brand']>) =>
    onChange({ ...content, brand: { ...b, ...patch } });

  return (
    <div className="space-y-6">
      <SectionPanel
        title="Logos & Visual Identity"
        description="Manage the transparent banner logo, footer giant logo, and preloader logo."
      >
        <ImagePickerField
          label="Banner Logo (top header)"
          value={b.bannerLogoUrl}
          onChange={(url) => setBrand({ bannerLogoUrl: url })}
          media={media}
          onMediaUploaded={onMediaUploaded}
          hint="Use a transparent PNG with dark lettering so it reads clearly on the light hero backdrop."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
          <Field label={`Desktop Banner Logo Height (${b.bannerLogoHeight}px)`}>
            <input
              type="range"
              min={44}
              max={130}
              step={2}
              value={b.bannerLogoHeight}
              onChange={(e) => setBrand({ bannerLogoHeight: Number(e.target.value) })}
              className="accent-[#E8334A] w-full"
            />
          </Field>
          <Field label={`Mobile Banner Logo Height (${b.bannerLogoHeightMobile}px)`}>
            <input
              type="range"
              min={32}
              max={76}
              step={2}
              value={b.bannerLogoHeightMobile}
              onChange={(e) => setBrand({ bannerLogoHeightMobile: Number(e.target.value) })}
              className="accent-[#E8334A] w-full"
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-3 border-t border-neutral-100">
          <ImagePickerField
            label="Footer Large Logo"
            value={b.footerLogoUrl}
            onChange={(url) => setBrand({ footerLogoUrl: url })}
            media={media}
            onMediaUploaded={onMediaUploaded}
            darkPreview
            hint="Displayed centered at large scale inside the dark charcoal footer."
          />
          <ImagePickerField
            label="Preloader Logo"
            value={b.preloaderLogoUrl}
            onChange={(url) => setBrand({ preloaderLogoUrl: url })}
            media={media}
            onMediaUploaded={onMediaUploaded}
            darkPreview
            hint="Shown briefly during the opening intro screen."
          />
        </div>
      </SectionPanel>

      <SectionPanel title="Site Metadata, Contact & Popup">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Site Name" htmlFor="brand-name">
            <TextInput id="brand-name" value={b.siteName} onChange={(v) => setBrand({ siteName: v })} />
          </Field>
          <Field label="Contact Email" htmlFor="brand-email">
            <TextInput
              id="brand-email"
              type="email"
              value={b.contactEmail}
              onChange={(v) => setBrand({ contactEmail: v })}
            />
          </Field>
        </div>
        <Field label="Browser Tab / SEO Title" htmlFor="brand-meta-title">
          <TextInput id="brand-meta-title" value={b.metaTitle} onChange={(v) => setBrand({ metaTitle: v })} />
        </Field>
        <Field label="SEO Meta Description" htmlFor="brand-meta-desc">
          <TextArea
            id="brand-meta-desc"
            rows={2}
            value={b.metaDescription}
            onChange={(v) => setBrand({ metaDescription: v })}
          />
        </Field>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Preloader Tagline" htmlFor="brand-preloader-tag">
            <TextInput
              id="brand-preloader-tag"
              value={b.preloaderTagline}
              onChange={(v) => setBrand({ preloaderTagline: v })}
            />
          </Field>
          <Field label="Copyright Line" htmlFor="brand-copyright">
            <TextInput
              id="brand-copyright"
              value={b.copyrightText}
              onChange={(v) => setBrand({ copyrightText: v })}
            />
          </Field>
        </div>
        <Field
          label="How It Works Video URL (optional)"
          htmlFor="brand-video"
          hint="Paste an MP4 URL or embed URL (YouTube/Vimeo embed). Leave empty to show the Video Coming Soon placeholder."
        >
          <TextInput
            id="brand-video"
            value={b.howItWorksVideoUrl}
            onChange={(v) => setBrand({ howItWorksVideoUrl: v })}
            placeholder="https://..."
          />
        </Field>
        <div className="flex flex-wrap items-center gap-6 pt-2 border-t border-neutral-100">
          <label className="inline-flex items-center gap-2 text-sm text-neutral-800 cursor-pointer">
            <input
              type="checkbox"
              checked={b.autoPopupEnabled}
              onChange={(e) => setBrand({ autoPopupEnabled: e.target.checked })}
              className="w-4 h-4 accent-[#E8334A]"
            />
            Show waitlist popup automatically once per visit
          </label>
          <div className="flex items-center gap-2 text-sm text-neutral-600">
            <label htmlFor="popup-delay">Delay (seconds)</label>
            <input
              id="popup-delay"
              type="number"
              min={3}
              max={60}
              value={b.autoPopupDelaySec}
              onChange={(e) => setBrand({ autoPopupDelaySec: Number(e.target.value) })}
              className="w-20 h-9 px-2.5 rounded-lg border border-neutral-300 font-mono tabular-nums text-sm"
            />
          </div>
        </div>
      </SectionPanel>

      <SectionPanel
        title="Navigation Bar"
        description="Edit top-bar links and the primary call-to-action button."
      >
        <Field label="Header CTA Button Label" htmlFor="nav-cta-label">
          <TextInput
            id="nav-cta-label"
            value={content.navigation.ctaLabel}
            onChange={(v) => onChange({ ...content, navigation: { ...content.navigation, ctaLabel: v } })}
          />
        </Field>
        <div className="space-y-3">
          {content.navigation.links.map((link, idx) => (
            <div key={link.id} className="grid grid-cols-12 gap-2 items-center">
              <input
                aria-label={`Nav number ${idx + 1}`}
                className={`${inputClass} col-span-2 font-mono`}
                value={link.num}
                onChange={(e) => {
                  const next = [...content.navigation.links];
                  next[idx] = { ...link, num: e.target.value };
                  onChange({ ...content, navigation: { ...content.navigation, links: next } });
                }}
              />
              <input
                aria-label={`Nav label ${idx + 1}`}
                className={`${inputClass} col-span-5`}
                value={link.label}
                onChange={(e) => {
                  const next = [...content.navigation.links];
                  next[idx] = { ...link, label: e.target.value };
                  onChange({ ...content, navigation: { ...content.navigation, links: next } });
                }}
              />
              <input
                aria-label={`Nav href ${idx + 1}`}
                className={`${inputClass} col-span-4 font-mono text-xs`}
                value={link.href}
                onChange={(e) => {
                  const next = [...content.navigation.links];
                  next[idx] = { ...link, href: e.target.value };
                  onChange({ ...content, navigation: { ...content.navigation, links: next } });
                }}
              />
              <button
                type="button"
                aria-label={`Remove ${link.label}`}
                disabled={content.navigation.links.length <= 1}
                onClick={() => {
                  const next = content.navigation.links.filter((_, i) => i !== idx);
                  onChange({ ...content, navigation: { ...content.navigation, links: next } });
                }}
                className="col-span-1 h-10 rounded-lg border border-neutral-200 flex items-center justify-center text-neutral-400 hover:text-[#DC2626] disabled:opacity-40 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            const nextNum = String(content.navigation.links.length + 1).padStart(2, '0');
            onChange({
              ...content,
              navigation: {
                ...content.navigation,
                links: [
                  ...content.navigation.links,
                  { id: `nav-${Date.now()}`, num: nextNum, label: 'New Link', href: '#waitlist' },
                ],
              },
            });
          }}
          className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-neutral-300 text-xs font-medium text-neutral-700 hover:bg-neutral-50 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" /> Add Nav Link
        </button>
      </SectionPanel>
    </div>
  );
}

export function HeroEditor({ content, onChange, media, onMediaUploaded }: ContentProps) {
  const h = content.hero;
  const setHero = (patch: Partial<SiteContent['hero']>) =>
    onChange({ ...content, hero: { ...h, ...patch } });

  return (
    <div className="space-y-6">
      <SectionPanel
        title="Hero Banner"
        description="Edit headlines, subtitle, buttons, background photography, and centered emblem position."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Status Kicker">
            <TextInput value={h.comingSoonLabel} onChange={(v) => setHero({ comingSoonLabel: v })} />
          </Field>
          <Field label="Bottom-Right Corner Tag">
            <TextInput value={h.cornerTag} onChange={(v) => setHero({ cornerTag: v })} />
          </Field>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Field label="Headline Line 1">
            <TextInput value={h.headlineLine1} onChange={(v) => setHero({ headlineLine1: v })} />
          </Field>
          <Field label="Headline Line 2">
            <TextInput value={h.headlineLine2} onChange={(v) => setHero({ headlineLine2: v })} />
          </Field>
          <Field label="Headline Line 3 (Red)">
            <TextInput value={h.headlineLine3} onChange={(v) => setHero({ headlineLine3: v })} />
          </Field>
        </div>
        <Field label="Subtitle">
          <TextArea rows={2} value={h.subtitle} onChange={(v) => setHero({ subtitle: v })} />
        </Field>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Primary Button Label">
            <TextInput value={h.primaryCta} onChange={(v) => setHero({ primaryCta: v })} />
          </Field>
          <Field label="Secondary Button Label">
            <TextInput value={h.secondaryCta} onChange={(v) => setHero({ secondaryCta: v })} />
          </Field>
        </div>
        <ImagePickerField
          label="Hero Banner Background Image"
          value={h.imageUrl}
          onChange={(url) => setHero({ imageUrl: url })}
          media={media}
          onMediaUploaded={onMediaUploaded}
        />
        <Field label="Hero Image Alt Text">
          <TextInput value={h.imageAlt} onChange={(v) => setHero({ imageAlt: v })} />
        </Field>
        <CalibrationEditor
          title="Animated Emblem Position on Hero Cap"
          value={h.emblemCalibration}
          onChange={(emblemCalibration) => setHero({ emblemCalibration })}
        />
      </SectionPanel>

      <SectionPanel
        title="Scrolling Marquee Band"
        description="Manage the red ticker banner directly beneath the hero section."
      >
        <div className="space-y-2.5">
          {content.marquee.map((item, idx) => (
            <div key={item.id} className="flex items-center gap-2">
              <input
                aria-label={`Marquee text ${idx + 1}`}
                className={`${inputClass} flex-1`}
                value={item.text}
                onChange={(e) => {
                  const next = [...content.marquee];
                  next[idx] = { ...item, text: e.target.value };
                  onChange({ ...content, marquee: next });
                }}
              />
              <label className="inline-flex items-center gap-1.5 px-2.5 h-10 rounded-lg border border-neutral-200 text-xs text-neutral-700 cursor-pointer whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={item.outline}
                  onChange={(e) => {
                    const next = [...content.marquee];
                    next[idx] = { ...item, outline: e.target.checked };
                    onChange({ ...content, marquee: next });
                  }}
                  className="accent-[#E8334A]"
                />
                Outline
              </label>
              <button
                type="button"
                aria-label={`Remove marquee item ${idx + 1}`}
                disabled={content.marquee.length <= 1}
                onClick={() =>
                  onChange({
                    ...content,
                    marquee: content.marquee.filter((_, i) => i !== idx),
                  })
                }
                className="w-10 h-10 rounded-lg border border-neutral-200 flex items-center justify-center text-neutral-400 hover:text-[#DC2626] disabled:opacity-40 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() =>
            onChange({
              ...content,
              marquee: [
                ...content.marquee,
                { id: `mq-${Date.now()}`, text: 'NEW PHRASE', outline: content.marquee.length % 2 === 1 },
              ],
            })
          }
          className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-neutral-300 text-xs font-medium text-neutral-700 hover:bg-neutral-50 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" /> Add Phrase
        </button>
      </SectionPanel>
    </div>
  );
}

export function ConceptEditor({ content, onChange, media, onMediaUploaded }: ContentProps) {
  const c = content.concept;
  const setConcept = (patch: Partial<SiteContent['concept']>) =>
    onChange({ ...content, concept: { ...c, ...patch } });

  return (
    <SectionPanel
      title="01 / The Concept"
      description="Control the editorial statement, image, and three highlight tiles."
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Section Eyebrow">
          <TextInput value={c.eyebrow} onChange={(v) => setConcept({ eyebrow: v })} />
        </Field>
        <Field label="Background Text">
          <TextInput value={c.watermark} onChange={(v) => setConcept({ watermark: v })} />
        </Field>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Field label="Statement (Before Accent)">
          <TextArea rows={2} value={c.statementBefore} onChange={(v) => setConcept({ statementBefore: v })} />
        </Field>
        <Field label="Statement (Highlighted Accent)">
          <TextArea rows={2} value={c.statementAccent} onChange={(v) => setConcept({ statementAccent: v })} />
        </Field>
        <Field label="Statement (After Accent)">
          <TextArea rows={2} value={c.statementAfter} onChange={(v) => setConcept({ statementAfter: v })} />
        </Field>
      </div>
      <ImagePickerField
        label="Concept Photo"
        value={c.imageUrl}
        onChange={(url) => setConcept({ imageUrl: url })}
        media={media}
        onMediaUploaded={onMediaUploaded}
      />
      <Field label="Concept Image Alt Text">
        <TextInput value={c.imageAlt} onChange={(v) => setConcept({ imageAlt: v })} />
      </Field>
      <div className="pt-4 border-t border-neutral-100 space-y-3">
        <div className="text-xs font-semibold text-neutral-800">Feature Tiles</div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {c.tiles.map((tile, idx) => (
            <div key={tile.id} className="space-y-2 pb-2 md:pb-0">
              <TextInput
                value={tile.title}
                onChange={(v) => {
                  const next = [...c.tiles];
                  next[idx] = { ...tile, title: v };
                  setConcept({ tiles: next });
                }}
              />
              <TextArea
                rows={3}
                value={tile.description}
                onChange={(v) => {
                  const next = [...c.tiles];
                  next[idx] = { ...tile, description: v };
                  setConcept({ tiles: next });
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </SectionPanel>
  );
}

export function SwapEditor({ content, onChange, media, onMediaUploaded }: ContentProps) {
  const s = content.swap;
  const setSwap = (patch: Partial<SiteContent['swap']>) =>
    onChange({ ...content, swap: { ...s, ...patch } });

  return (
    <SectionPanel
      title="02 / The Swap Showcase"
      description="Configure the interactive magnetic swap section, cap photo, emblem labels, and alignment."
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Field label="Section Eyebrow">
          <TextInput value={s.eyebrow} onChange={(v) => setSwap({ eyebrow: v })} />
        </Field>
        <Field label="Heading (Solid White)">
          <TextInput value={s.headingSolid} onChange={(v) => setSwap({ headingSolid: v })} />
        </Field>
        <Field label="Heading (Outline)">
          <TextInput value={s.headingOutline} onChange={(v) => setSwap({ headingOutline: v })} />
        </Field>
      </div>
      <Field label="Bottom Ticker Text">
        <TextInput value={s.tickerText} onChange={(v) => setSwap({ tickerText: v })} />
      </Field>
      <ImagePickerField
        label="Base Cap Image"
        value={s.capImageUrl}
        onChange={(url) => setSwap({ capImageUrl: url })}
        media={media}
        onMediaUploaded={onMediaUploaded}
      />
      <Field label="Cap Image Alt Text">
        <TextInput value={s.capImageAlt} onChange={(v) => setSwap({ capImageAlt: v })} />
      </Field>
      <div className="pt-4 border-t border-neutral-100 space-y-3">
        <div className="text-xs font-semibold text-neutral-800">Emblem Showcase Labels (3 Steps)</div>
        {s.emblems.map((em, idx) => (
          <div key={em.id} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center pb-3 border-b border-neutral-100 last:border-b-0">
            <div className="md:col-span-2">
              <TextInput
                value={em.key}
                onChange={(v) => {
                  const next = [...s.emblems];
                  next[idx] = { ...em, key: v };
                  setSwap({ emblems: next });
                }}
                placeholder="KEY"
              />
            </div>
            <div className="md:col-span-3">
              <TextInput
                value={em.name}
                onChange={(v) => {
                  const next = [...s.emblems];
                  next[idx] = { ...em, name: v };
                  setSwap({ emblems: next });
                }}
                placeholder="Display Name"
              />
            </div>
            <div className="md:col-span-5">
              <TextInput
                value={em.sub}
                onChange={(v) => {
                  const next = [...s.emblems];
                  next[idx] = { ...em, sub: v };
                  setSwap({ emblems: next });
                }}
                placeholder="Description"
              />
            </div>
            <div className="md:col-span-2 flex items-center gap-2">
              <input
                type="color"
                aria-label={`Accent color for ${em.name}`}
                value={em.accent}
                onChange={(e) => {
                  const next = [...s.emblems];
                  next[idx] = { ...em, accent: e.target.value };
                  setSwap({ emblems: next });
                }}
                className="w-10 h-10 rounded-md border border-neutral-300 cursor-pointer p-0.5"
              />
              <span className="font-mono text-xs text-neutral-600">{em.accent}</span>
            </div>
          </div>
        ))}
      </div>
      <CalibrationEditor
        title="Animated Emblem Position on Swap Cap"
        value={s.emblemCalibration}
        onChange={(emblemCalibration) => setSwap({ emblemCalibration })}
      />
    </SectionPanel>
  );
}

export function ProductsEditor({ content, onChange, media, onMediaUploaded }: ContentProps) {
  const l = content.launching;
  const setLaunching = (patch: Partial<SiteContent['launching']>) =>
    onChange({ ...content, launching: { ...l, ...patch } });

  function moveProduct(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= l.products.length) return;
    const next = [...l.products];
    [next[idx], next[target]] = [next[target], next[idx]];
    setLaunching({
      products: next.map((p, i) => ({ ...p, num: String(i + 1).padStart(2, '0') })),
    });
  }

  return (
    <div className="space-y-6">
      <SectionPanel title="03 / What's Launching Header">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Eyebrow">
            <TextInput value={l.eyebrow} onChange={(v) => setLaunching({ eyebrow: v })} />
          </Field>
          <Field label="Section Heading">
            <TextInput value={l.heading} onChange={(v) => setLaunching({ heading: v })} />
          </Field>
        </div>
        <Field label="Section Description">
          <TextArea rows={2} value={l.description} onChange={(v) => setLaunching({ description: v })} />
        </Field>
      </SectionPanel>

      <SectionPanel
        title={`Product Launch Cards (${l.products.length})`}
        description="Add, reorder, edit, or remove caps and emblem packs shown in the horizontal showcase."
        actions={
          <button
            type="button"
            onClick={() =>
              setLaunching({
                products: [
                  ...l.products,
                  {
                    id: `prod-${Date.now()}`,
                    num: String(l.products.length + 1).padStart(2, '0'),
                    title: 'New Launch Item',
                    description: 'Describe this cap or magnetic emblem set.',
                    imageUrl: 'hero-product.jpg',
                    imageAlt: 'SlapTite product',
                    ribbon: '',
                    waitlistInterest: content.waitlist.interests[0] || 'Ball Caps',
                    ctaLabel: 'Notify me',
                  },
                ],
              })
            }
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#E8334A] text-white text-xs font-medium hover:bg-[#d32a40] cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" /> Add Product
          </button>
        }
      >
        <div className="divide-y divide-neutral-200">
          {l.products.map((prod, idx) => {
            const update = (patch: Partial<typeof prod>) => {
              const next = [...l.products];
              next[idx] = { ...prod, ...patch };
              setLaunching({ products: next });
            };
            return (
              <div key={prod.id} className="py-6 first:pt-0 last:pb-0 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-sm font-semibold text-[#14161B]">
                    <span className="font-mono text-[#E8334A] mr-2">{prod.num}</span>
                    {prod.title || 'Untitled Product'}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveProduct(idx, -1)}
                      aria-label={`Move ${prod.title} up`}
                      className="w-8 h-8 rounded-md border border-neutral-200 flex items-center justify-center text-neutral-600 hover:bg-neutral-50 disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === l.products.length - 1}
                      onClick={() => moveProduct(idx, 1)}
                      aria-label={`Move ${prod.title} down`}
                      className="w-8 h-8 rounded-md border border-neutral-200 flex items-center justify-center text-neutral-600 hover:bg-neutral-50 disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={l.products.length <= 1}
                      onClick={() =>
                        setLaunching({
                          products: l.products
                            .filter((_, i) => i !== idx)
                            .map((p, i) => ({ ...p, num: String(i + 1).padStart(2, '0') })),
                        })
                      }
                      aria-label={`Remove ${prod.title}`}
                      className="w-8 h-8 rounded-md border border-neutral-200 flex items-center justify-center text-neutral-400 hover:text-[#DC2626] disabled:opacity-35 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="Title">
                    <TextInput value={prod.title} onChange={(v) => update({ title: v })} />
                  </Field>
                  <Field label="Top Ribbon Label (optional)">
                    <TextInput
                      value={prod.ribbon}
                      onChange={(v) => update({ ribbon: v })}
                      placeholder="e.g. HERO PRODUCT"
                    />
                  </Field>
                </div>
                <Field label="Description">
                  <TextArea rows={2} value={prod.description} onChange={(v) => update({ description: v })} />
                </Field>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="CTA Button Label">
                    <TextInput value={prod.ctaLabel} onChange={(v) => update({ ctaLabel: v })} />
                  </Field>
                  <Field label="Pre-selected Waitlist Interest">
                    <select
                      className={inputClass}
                      value={prod.waitlistInterest}
                      onChange={(e) => update({ waitlistInterest: e.target.value })}
                    >
                      {content.waitlist.interests.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                      <option value="General Waitlist">General Waitlist</option>
                    </select>
                  </Field>
                </div>
                <ImagePickerField
                  label="Product Photo"
                  value={prod.imageUrl}
                  onChange={(url) => update({ imageUrl: url })}
                  media={media}
                  onMediaUploaded={onMediaUploaded}
                />
                <Field label="Photo Alt Text">
                  <TextInput value={prod.imageAlt} onChange={(v) => update({ imageAlt: v })} />
                </Field>
              </div>
            );
          })}
        </div>
      </SectionPanel>
    </div>
  );
}

export function HowItWorksEditor({ content, onChange, media, onMediaUploaded }: ContentProps) {
  const h = content.howItWorks;
  const setHow = (patch: Partial<SiteContent['howItWorks']>) =>
    onChange({ ...content, howItWorks: { ...h, ...patch } });

  return (
    <SectionPanel
      title="04 / How It Works"
      description="Edit the side image and step-by-step instructions."
      actions={
        <button
          type="button"
          onClick={() =>
            setHow({
              steps: [
                ...h.steps,
                {
                  id: `step-${Date.now()}`,
                  num: String(h.steps.length + 1).padStart(2, '0'),
                  title: 'New Step',
                  description: 'Describe this step.',
                },
              ],
            })
          }
          className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-neutral-300 text-xs font-medium text-neutral-700 hover:bg-neutral-50 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" /> Add Step
        </button>
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Eyebrow">
          <TextInput value={h.eyebrow} onChange={(v) => setHow({ eyebrow: v })} />
        </Field>
        <Field label="Heading">
          <TextInput value={h.heading} onChange={(v) => setHow({ heading: v })} />
        </Field>
      </div>
      <Field label="Intro Copy">
        <TextArea rows={2} value={h.story} onChange={(v) => setHow({ story: v })} />
      </Field>
      <ImagePickerField
        label="Section Photo"
        value={h.imageUrl}
        onChange={(url) => setHow({ imageUrl: url })}
        media={media}
        onMediaUploaded={onMediaUploaded}
      />
      <Field label="Image Alt Text">
        <TextInput value={h.imageAlt} onChange={(v) => setHow({ imageAlt: v })} />
      </Field>
      <div className="pt-4 border-t border-neutral-100 space-y-4">
        {h.steps.map((step, idx) => (
          <div key={step.id} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start pb-3 border-b border-neutral-100 last:border-b-0">
            <div className="md:col-span-2">
              <TextInput
                value={step.num}
                onChange={(v) => {
                  const next = [...h.steps];
                  next[idx] = { ...step, num: v };
                  setHow({ steps: next });
                }}
              />
            </div>
            <div className="md:col-span-4">
              <TextInput
                value={step.title}
                onChange={(v) => {
                  const next = [...h.steps];
                  next[idx] = { ...step, title: v };
                  setHow({ steps: next });
                }}
              />
            </div>
            <div className="md:col-span-5">
              <TextArea
                rows={2}
                value={step.description}
                onChange={(v) => {
                  const next = [...h.steps];
                  next[idx] = { ...step, description: v };
                  setHow({ steps: next });
                }}
              />
            </div>
            <button
              type="button"
              disabled={h.steps.length <= 1}
              onClick={() =>
                setHow({
                  steps: h.steps
                    .filter((_, i) => i !== idx)
                    .map((s, i) => ({ ...s, num: String(i + 1).padStart(2, '0') })),
                })
              }
              aria-label={`Delete step ${step.title}`}
              className="md:col-span-1 h-10 rounded-lg border border-neutral-200 flex items-center justify-center text-neutral-400 hover:text-[#DC2626] disabled:opacity-40 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </SectionPanel>
  );
}

export function WaitlistCopyEditor({
  content,
  onChange,
}: Pick<ContentProps, 'content' | 'onChange'>) {
  const w = content.waitlist;
  const setW = (patch: Partial<SiteContent['waitlist']>) =>
    onChange({ ...content, waitlist: { ...w, ...patch } });
  const [newInterest, setNewInterest] = useState('');

  return (
    <SectionPanel
      title="05 / Waitlist Form & Popup Copy"
      description="Customize the inline waitlist section, modal wording, success state, and dropdown interest choices."
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Eyebrow">
          <TextInput value={w.eyebrow} onChange={(v) => setW({ eyebrow: v })} />
        </Field>
        <Field label="Section Heading">
          <TextInput value={w.heading} onChange={(v) => setW({ heading: v })} />
        </Field>
      </div>
      <Field label="Section Subtitle">
        <TextArea rows={2} value={w.subtitle} onChange={(v) => setW({ subtitle: v })} />
      </Field>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Popup Modal Title">
          <TextInput value={w.modalTitle} onChange={(v) => setW({ modalTitle: v })} />
        </Field>
        <Field label="Popup Modal Subtitle">
          <TextInput value={w.modalSubtitle} onChange={(v) => setW({ modalSubtitle: v })} />
        </Field>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Submit Button Label">
          <TextInput value={w.submitLabel} onChange={(v) => setW({ submitLabel: v })} />
        </Field>
        <Field label="Privacy Note">
          <TextInput value={w.privacyNote} onChange={(v) => setW({ privacyNote: v })} />
        </Field>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Success Heading">
          <TextInput value={w.successHeading} onChange={(v) => setW({ successHeading: v })} />
        </Field>
        <Field label="Success Message">
          <TextInput value={w.successCopy} onChange={(v) => setW({ successCopy: v })} />
        </Field>
      </div>

      <div className="pt-4 border-t border-neutral-100 space-y-3">
        <div className="text-xs font-semibold text-neutral-800">Interest Dropdown Options</div>
        <div className="space-y-2">
          {w.interests.map((opt, idx) => (
            <div key={`${opt}-${idx}`} className="flex items-center gap-2">
              <input
                className={inputClass}
                value={opt}
                onChange={(e) => {
                  const next = [...w.interests];
                  next[idx] = e.target.value;
                  setW({ interests: next });
                }}
              />
              <button
                type="button"
                disabled={w.interests.length <= 1}
                onClick={() => setW({ interests: w.interests.filter((_, i) => i !== idx) })}
                aria-label={`Remove option ${opt}`}
                className="w-10 h-10 rounded-lg border border-neutral-200 flex items-center justify-center text-neutral-400 hover:text-[#DC2626] disabled:opacity-40 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            className={inputClass}
            value={newInterest}
            onChange={(e) => setNewInterest(e.target.value)}
            placeholder="Add new interest option…"
          />
          <button
            type="button"
            onClick={() => {
              const trimmed = newInterest.trim();
              if (!trimmed) return;
              setW({ interests: [...w.interests, trimmed] });
              setNewInterest('');
            }}
            className="h-10 px-4 rounded-lg bg-[#14161B] text-white text-xs font-medium whitespace-nowrap cursor-pointer"
          >
            Add Option
          </button>
        </div>
      </div>
    </SectionPanel>
  );
}

export function FooterEditor({
  content,
  onChange,
}: Pick<ContentProps, 'content' | 'onChange'>) {
  const f = content.footer;
  const setF = (patch: Partial<SiteContent['footer']>) =>
    onChange({ ...content, footer: { ...f, ...patch } });

  return (
    <SectionPanel
      title="Footer & Social Links"
      description="Manage the footer tagline and social profile URLs."
    >
      <Field label="Footer Tagline">
        <TextInput value={f.tagline} onChange={(v) => setF({ tagline: v })} />
      </Field>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Field label="Instagram URL">
          <TextInput
            value={f.social.instagram}
            onChange={(v) => setF({ social: { ...f.social, instagram: v } })}
            placeholder="https://instagram.com/..."
          />
        </Field>
        <Field label="TikTok URL">
          <TextInput
            value={f.social.tiktok}
            onChange={(v) => setF({ social: { ...f.social, tiktok: v } })}
            placeholder="https://tiktok.com/@..."
          />
        </Field>
        <Field label="X (Twitter) URL">
          <TextInput
            value={f.social.x}
            onChange={(v) => setF({ social: { ...f.social, x: v } })}
            placeholder="https://x.com/..."
          />
        </Field>
      </div>
    </SectionPanel>
  );
}

export function SettingsEditor({
  content,
  usesEnvPassword,
  onImportContent,
  onResetDefaults,
  onNotify,
}: {
  content: SiteContent;
  usesEnvPassword: boolean;
  onImportContent: (next: SiteContent) => void;
  onResetDefaults: () => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}) {
  const [curPass, setCurPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [changing, setChanging] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const importRef = useRef<HTMLInputElement | null>(null);

  function handleExportJson() {
    const blob = new Blob([JSON.stringify(content, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `slaptite-cms-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    onNotify('Downloaded site content backup JSON.');
  }

  async function handleImportJson(file: File | null) {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as SiteContent;
      onImportContent(parsed);
      onNotify('Imported JSON into draft. Click Save Changes to publish.');
    } catch {
      onNotify('Invalid JSON backup file.', true);
    } finally {
      if (importRef.current) importRef.current.value = '';
    }
  }

  async function handlePasswordChange(e: FormEvent) {
    e.preventDefault();
    if (newPass.length < 8) {
      onNotify('New password must be at least 8 characters.', true);
      return;
    }
    if (newPass !== confirmPass) {
      onNotify('New passwords do not match.', true);
      return;
    }
    setChanging(true);
    try {
      await cmsApi.changePassword(curPass, newPass);
      setCurPass('');
      setNewPass('');
      setConfirmPass('');
      onNotify('Admin password updated.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to update password.', true);
    } finally {
      setChanging(false);
    }
  }

  return (
    <div className="space-y-6">
      <SectionPanel
        title="Backup & Restore"
        description="Export a full JSON snapshot of your website copy and settings, or restore the original SlapTite defaults."
      >
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#14161B] text-white text-xs font-medium cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export Backup JSON
          </button>
          <button
            type="button"
            onClick={() => importRef.current?.click()}
            className="inline-flex items-center gap-2 h-9 px-4 rounded-lg border border-neutral-300 bg-white text-xs font-medium text-neutral-700 hover:bg-neutral-50 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" /> Import Backup JSON
          </button>
          <input
            ref={importRef}
            type="file"
            accept="application/json"
            className="sr-only"
            onChange={(e) => handleImportJson(e.target.files?.[0] ?? null)}
          />
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 h-9 px-4 rounded-lg border border-red-200 text-xs font-medium text-[#DC2626] hover:bg-red-50 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset to Defaults
            </button>
          ) : (
            <div className="inline-flex items-center gap-2">
              <button
                type="button"
                onClick={async () => {
                  await onResetDefaults();
                  setConfirmReset(false);
                }}
                className="h-9 px-3.5 rounded-lg bg-[#DC2626] text-white text-xs font-medium cursor-pointer"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="h-9 px-3 rounded-lg border border-neutral-300 text-xs text-neutral-600 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </SectionPanel>

      <SectionPanel
        title="Admin Access Security"
        description={
          usesEnvPassword
            ? 'This CMS password is managed by the CMS_ADMIN_PASSWORD server secret.'
            : 'Update the password used to sign in to this CMS backend.'
        }
      >
        {usesEnvPassword ? (
          <p className="text-sm text-neutral-600">
            To change the password, update <span className="font-mono text-xs">CMS_ADMIN_PASSWORD</span> in your environment secrets and restart the app.
          </p>
        ) : (
          <form onSubmit={handlePasswordChange} className="max-w-md space-y-4">
            <Field label="Current Password" htmlFor="sec-cur">
              <TextInput id="sec-cur" type="password" value={curPass} onChange={setCurPass} />
            </Field>
            <Field label="New Password" htmlFor="sec-new">
              <TextInput id="sec-new" type="password" value={newPass} onChange={setNewPass} />
            </Field>
            <Field label="Confirm New Password" htmlFor="sec-confirm">
              <TextInput id="sec-confirm" type="password" value={confirmPass} onChange={setConfirmPass} />
            </Field>
            <button
              type="submit"
              disabled={changing}
              className="h-9 px-4 rounded-lg bg-[#14161B] text-white text-xs font-medium hover:bg-[#22252C] disabled:opacity-60 cursor-pointer"
            >
              {changing ? 'Updating…' : 'Update Password'}
            </button>
          </form>
        )}
      </SectionPanel>
    </div>
  );
}
