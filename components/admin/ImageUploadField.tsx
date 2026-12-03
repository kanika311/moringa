'use client';

import React, { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { ArrowLeft, ArrowRight, ImagePlus, Trash2, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { uploadMediaAsWebP } from '@/lib/image-webp';

export interface UploadedImageItem {
  url: string;
  publicId?: string;
  alt?: string;
  order: number;
}

export function SingleImageUpload({
  label = 'Image (Auto WebP)',
  value,
  onChange,
  folder = 'moringa-store',
}: {
  label?: string;
  value: string;
  onChange: (url: string) => void;
  folder?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadMediaAsWebP(file, folder);
      onChange(res.url);
      toast.success('Uploaded as WebP!');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-muted-foreground">{label}</label>
      <div className="flex flex-wrap items-center gap-3">
        {value && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={value}
            alt="Preview"
            className="h-14 w-14 rounded-xl border object-cover bg-muted shrink-0"
          />
        )}
        <div className="flex flex-1 flex-wrap items-center gap-2 min-w-[220px]">
          <input
            ref={inputRef}
            type="file"
            accept="image/*,.webp"
            onChange={handleFile}
            className="hidden"
          />
          <Button
            type="button"
            variant="secondary"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="gap-1.5"
          >
            <Upload className="h-4 w-4" />
            {uploading ? 'Converting to WebP...' : 'Choose Media (WebP)'}
          </Button>
          <Input
            placeholder="or paste image URL"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="flex-1 min-w-[160px]"
          />
        </div>
      </div>
    </div>
  );
}

export function MultiImageUpload({
  images,
  onChange,
  folder = 'moringa-products',
}: {
  images: UploadedImageItem[];
  onChange: (next: UploadedImageItem[]) => void;
  folder?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploading(true);
    try {
      const uploaded: UploadedImageItem[] = [];
      for (const file of files) {
        const res = await uploadMediaAsWebP(file, folder);
        uploaded.push({
          url: res.url,
          publicId: res.publicId,
          alt: file.name.replace(/\.[^.]+$/, ''),
          order: images.length + uploaded.length,
        });
      }
      onChange([...images, ...uploaded].map((img, idx) => ({ ...img, order: idx })));
      toast.success(`Uploaded ${uploaded.length} WebP image(s)!`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= images.length) return;
    const copy = [...images];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    onChange(copy.map((img, i) => ({ ...img, order: i })));
  };

  const remove = (idx: number) => {
    onChange(
      images.filter((_, i) => i !== idx).map((img, i) => ({ ...img, order: i }))
    );
  };

  return (
    <div className="space-y-3 rounded-2xl border bg-muted/20 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-semibold">Product Media Gallery (Auto WebP)</p>
          <p className="text-xs text-muted-foreground">
            Upload one or more photos from your device — automatically converted & saved as .webp.
          </p>
        </div>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/*,.webp"
          onChange={handleFiles}
          className="hidden"
        />
        <Button
          type="button"
          variant="secondary"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="gap-1.5"
        >
          <ImagePlus className="h-4 w-4" />
          {uploading ? 'Converting to WebP...' : 'Upload Media (WebP)'}
        </Button>
      </div>

      {images.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {images.map((img, idx) => (
            <div
              key={`${img.url}-${idx}`}
              className="group relative overflow-hidden rounded-xl border bg-card p-2"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.url}
                alt={img.alt || 'Product image'}
                className="aspect-square w-full rounded-lg object-cover bg-muted"
              />
              {idx === 0 && (
                <span className="absolute left-3 top-3 rounded-full bg-moringa-700 px-2 py-0.5 text-[10px] font-bold text-white">
                  Main
                </span>
              )}
              <div className="mt-2 flex items-center justify-between gap-1">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => move(idx, -1)}
                  className="rounded p-1 hover:bg-muted disabled:opacity-30"
                  title="Move Left"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === images.length - 1}
                  onClick={() => move(idx, 1)}
                  className="rounded p-1 hover:bg-muted disabled:opacity-30"
                  title="Move Right"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => remove(idx)}
                  className="rounded p-1 text-red-600 hover:bg-red-50"
                  title="Remove"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
