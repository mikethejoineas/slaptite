import { useRef, useState } from 'react';
import { Upload, Trash2, Copy, Check } from 'lucide-react';
import type { MediaAsset } from '../../shared/cmsTypes';
import { cmsApi, formatBytes, resolvePreviewUrl } from './api';
import { SectionPanel } from './CmsFields';

export function MediaPanel({
  media,
  onUploaded,
  onDeleted,
  onNotify,
}: {
  media: MediaAsset[];
  onUploaded: (asset: MediaAsset) => void;
  onDeleted: (id: string) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}) {
  const [filter, setFilter] = useState<'all' | 'uploaded' | 'site'>('all');
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const filtered = media.filter((m) => (filter === 'all' ? true : m.source === filter));

  async function handleFiles(files: FileList | null) {
    if (!files || !files.length) return;
    setUploading(true);
    try {
      let count = 0;
      for (const file of Array.from(files)) {
        if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
          onNotify(`Skipped ${file.name}: only PNG, JPG, and WEBP are supported.`, true);
          continue;
        }
        if (file.size > 5 * 1024 * 1024) {
          onNotify(`Skipped ${file.name}: max upload size is 5 MB.`, true);
          continue;
        }
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(new Error('Read error'));
          reader.readAsDataURL(file);
        });
        const res = await cmsApi.uploadMedia(file.name, dataUrl);
        onUploaded(res.item);
        count += 1;
      }
      if (count > 0) onNotify(`Uploaded ${count} ${count === 1 ? 'image' : 'images'}.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Upload failed.', true);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  async function handleDelete(item: MediaAsset) {
    try {
      await cmsApi.deleteMedia(item.id);
      onDeleted(item.id);
      onNotify(`Deleted ${item.name}.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Delete failed.', true);
    }
  }

  function handleCopy(item: MediaAsset) {
    navigator.clipboard?.writeText(item.url).catch(() => {});
    setCopiedId(item.id);
    setTimeout(() => setCopiedId((cur) => (cur === item.id ? null : cur)), 1800);
  }

  return (
    <SectionPanel
      title="Media Library"
      description="Upload PNG, JPG, or WEBP assets (max 5 MB each) and reuse them across logos, hero banners, and launch cards."
      actions={
        <>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#E8334A] text-white text-xs font-medium hover:bg-[#d32a40] disabled:opacity-60 cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" />
            {uploading ? 'Uploading…' : 'Upload Images'}
          </button>
          <input
            ref={fileRef}
            type="file"
            multiple
            accept="image/png,image/jpeg,image/webp"
            className="sr-only"
            onChange={(e) => handleFiles(e.target.files)}
          />
        </>
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 bg-neutral-100 rounded-lg">
          {(['all', 'uploaded', 'site'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                filter === tab
                  ? 'bg-white text-[#14161B] shadow-xs'
                  : 'text-neutral-600 hover:text-[#14161B]'
              }`}
            >
              {tab === 'all' ? 'All Assets' : tab === 'uploaded' ? 'Uploaded' : 'Site Assets'}
            </button>
          ))}
        </div>
        <span className="text-xs text-neutral-500 font-mono tabular-nums">
          {filtered.length} {filtered.length === 1 ? 'file' : 'files'}
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="py-12 text-center border border-dashed border-neutral-300 rounded-xl bg-neutral-50">
          <p className="text-sm font-medium text-neutral-700">No images in this view yet.</p>
          <p className="text-xs text-neutral-500 mt-1">Upload a PNG, JPG, or WEBP image to use it anywhere on your site.</p>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="mt-4 inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#14161B] text-white text-xs font-medium cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            Upload First Image
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="border border-neutral-200 rounded-lg overflow-hidden bg-white flex flex-col"
            >
              <div className="aspect-[4/3] bg-[#F5F2EC] flex items-center justify-center p-2 border-b border-neutral-100">
                <img
                  src={resolvePreviewUrl(item.url)}
                  alt={item.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="p-3 flex flex-col gap-2 flex-1 justify-between">
                <div>
                  <div className="text-xs font-medium text-[#14161B] truncate" title={item.name}>
                    {item.name}
                  </div>
                  <div className="text-[11px] text-neutral-500 mt-0.5 flex items-center gap-1.5 font-mono tabular-nums">
                    <span>{item.source === 'uploaded' ? 'Uploaded' : 'Site'}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatBytes(item.sizeBytes)}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => handleCopy(item)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 h-8 rounded-md border border-neutral-200 text-[11px] font-medium text-neutral-700 hover:bg-neutral-50 cursor-pointer"
                  >
                    {copiedId === item.id ? (
                      <>
                        <Check className="w-3 h-3 text-[#16A34A]" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" /> Copy Path
                      </>
                    )}
                  </button>
                  {item.source === 'uploaded' ? (
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      aria-label={`Delete ${item.name}`}
                      className="w-8 h-8 rounded-md border border-neutral-200 text-neutral-500 hover:text-[#DC2626] hover:border-red-200 hover:bg-red-50 flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </SectionPanel>
  );
}
