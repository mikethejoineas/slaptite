import { useRef, useState, type ReactNode } from 'react';
import { Image as ImageIcon, Upload, X, Check } from 'lucide-react';
import type { EmblemCalibration, MediaAsset } from '../../shared/cmsTypes';
import { cmsApi, resolvePreviewUrl } from './api';

export function SectionPanel({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="bg-white border border-neutral-200 rounded-xl p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 pb-5 mb-5 border-b border-neutral-100">
        <div>
          <h2 className="text-base font-semibold text-[#14161B]">{title}</h2>
          {description ? (
            <p className="text-sm text-neutral-500 mt-1">{description}</p>
          ) : null}
        </div>
        {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
      </div>
      <div className="space-y-5">{children}</div>
    </section>
  );
}

export function Field({
  label,
  hint,
  children,
  htmlFor,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  htmlFor?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={htmlFor}
        className="text-xs font-medium text-neutral-700"
      >
        {label}
      </label>
      {children}
      {hint ? <p className="text-xs text-neutral-500">{hint}</p> : null}
    </div>
  );
}

export const inputClass =
  'w-full h-10 px-3 rounded-lg bg-white border border-neutral-300 text-sm text-[#14161B] placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#E8334A]/25 focus:border-[#E8334A] transition-colors';

export const textAreaClass =
  'w-full px-3 py-2.5 rounded-lg bg-white border border-neutral-300 text-sm text-[#14161B] placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#E8334A]/25 focus:border-[#E8334A] transition-colors resize-y min-h-[84px]';

export function TextInput({
  id,
  value,
  onChange,
  placeholder,
  type = 'text',
  maxLength,
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  maxLength?: number;
}) {
  return (
    <input
      id={id}
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      maxLength={maxLength}
      className={inputClass}
    />
  );
}

export function TextArea({
  id,
  value,
  onChange,
  placeholder,
  rows = 3,
  maxLength,
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  maxLength?: number;
}) {
  return (
    <textarea
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      maxLength={maxLength}
      className={textAreaClass}
    />
  );
}

export function CalibrationEditor({
  title,
  value,
  onChange,
}: {
  title: string;
  value: EmblemCalibration;
  onChange: (next: EmblemCalibration) => void;
}) {
  const sliders: Array<{
    key: keyof EmblemCalibration;
    label: string;
    min: number;
    max: number;
    step: number;
    suffix: string;
  }> = [
    { key: 'x', label: 'Horizontal X', min: 10, max: 90, step: 0.1, suffix: '%' },
    { key: 'y', label: 'Vertical Y', min: 10, max: 90, step: 0.1, suffix: '%' },
    { key: 'width', label: 'Emblem Size', min: 6, max: 40, step: 0.1, suffix: '%' },
    { key: 'rotate', label: 'Rotation', min: -35, max: 35, step: 0.5, suffix: '°' },
    { key: 'rotateY', label: 'Perspective Y', min: -45, max: 45, step: 1, suffix: '°' },
    { key: 'skewY', label: 'Skew Y', min: -20, max: 20, step: 0.5, suffix: '°' },
  ];

  return (
    <div className="pt-4 border-t border-neutral-100">
      <div className="text-xs font-semibold text-neutral-800 mb-3">{title}</div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {sliders.map((s) => (
          <div key={s.key} className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-neutral-600">{s.label}</span>
              <span className="font-mono tabular-nums text-[#14161B] font-medium">
                {value[s.key]}
                {s.suffix}
              </span>
            </div>
            <input
              type="range"
              min={s.min}
              max={s.max}
              step={s.step}
              value={value[s.key]}
              onChange={(e) => onChange({ ...value, [s.key]: Number(e.target.value) })}
              className="accent-[#E8334A] w-full"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ImagePickerField({
  label,
  value,
  onChange,
  media,
  onMediaUploaded,
  darkPreview = false,
  hint,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  media: MediaAsset[];
  onMediaUploaded: (asset: MediaAsset) => void;
  darkPreview?: boolean;
  hint?: string;
}) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement | null>(null);

  async function handleFile(file: File | null) {
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setError('Upload a PNG, JPG, or WEBP image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be 5 MB or smaller.');
      return;
    }
    setError('');
    setUploading(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Failed to read file.'));
        reader.readAsDataURL(file);
      });
      const res = await cmsApi.uploadMedia(file.name, dataUrl);
      onMediaUploaded(res.item);
      onChange(res.item.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <label className="text-xs font-medium text-neutral-700">{label}</label>
      <div className="flex flex-col sm:flex-row gap-3 items-start">
        <div
          className={`w-28 h-20 rounded-lg border border-neutral-200 overflow-hidden shrink-0 flex items-center justify-center p-1.5 ${
            darkPreview ? 'bg-[#22252C]' : 'bg-[#F5F2EC]'
          }`}
        >
          {value ? (
            <img
              src={resolvePreviewUrl(value)}
              alt={label}
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain"
            />
          ) : (
            <ImageIcon className="w-5 h-5 text-neutral-400" />
          )}
        </div>
        <div className="flex-1 w-full space-y-2">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/uploads/image.jpg or https://..."
            className={inputClass}
          />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#14161B] text-white text-xs font-medium hover:bg-[#22252C] disabled:opacity-60 cursor-pointer whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5" />
              {uploading ? 'Uploading…' : 'Upload Image'}
            </button>
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-neutral-300 bg-white text-xs font-medium text-neutral-700 hover:bg-neutral-50 cursor-pointer whitespace-nowrap"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              Choose from Library
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="sr-only"
              onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
            />
          </div>
          {error ? <p className="text-xs text-[#DC2626]">{error}</p> : null}
          {hint ? <p className="text-xs text-neutral-500">{hint}</p> : null}
        </div>
      </div>

      {pickerOpen ? (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Select image for ${label}`}
          onClick={() => setPickerOpen(false)}
        >
          <div
            className="bg-white rounded-xl border border-neutral-200 w-full max-w-3xl max-h-[82vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-200">
              <div>
                <h3 className="text-sm font-semibold text-[#14161B]">Media Library</h3>
                <p className="text-xs text-neutral-500">Pick an existing site asset or uploaded image</p>
              </div>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                aria-label="Close media picker"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-neutral-500 hover:bg-neutral-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {media.map((item) => {
                const selected = item.url === value;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onChange(item.url);
                      setPickerOpen(false);
                    }}
                    className={`group text-left rounded-lg border overflow-hidden cursor-pointer transition-colors ${
                      selected
                        ? 'border-[#E8334A] ring-2 ring-[#E8334A]/20'
                        : 'border-neutral-200 hover:border-neutral-400'
                    }`}
                  >
                    <div className="aspect-[4/3] bg-neutral-100 relative overflow-hidden flex items-center justify-center">
                      <img
                        src={resolvePreviewUrl(item.url)}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain p-1"
                      />
                      {selected ? (
                        <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#E8334A] text-white flex items-center justify-center">
                          <Check className="w-3 h-3" />
                        </span>
                      ) : null}
                    </div>
                    <div className="px-2 py-1.5 bg-white">
                      <div className="text-[11px] font-medium text-neutral-800 truncate">{item.name}</div>
                      <div className="text-[10px] text-neutral-400">
                        {item.source === 'uploaded' ? 'Uploaded' : 'Site Asset'}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
