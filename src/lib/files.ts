import { siteConfig } from '../config/siteConfig';
import { STORAGE_BUCKET, supabase } from './supabase';
import type { UploadedFile } from './types';

const MAX_BYTES = siteConfig.maxUploadMb * 1024 * 1024;
const COMPRESS_OVER = 1.5 * 1024 * 1024;
const MAX_EDGE = 2200;

export const ACCEPT = 'image/*,.pdf';

function isImage(file: File) {
  return file.type.startsWith('image/');
}

/** Shrinks large phone photos so they upload fast and stay under the limit. */
async function downscaleImage(file: File): Promise<File> {
  if (!isImage(file) || file.size <= COMPRESS_OVER || /heic|heif|gif/i.test(file.type)) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85));
    if (!blob || blob.size >= file.size) return file;
    const name = file.name.replace(/\.[^.]+$/, '') + '.jpg';
    return new File([blob], name, { type: 'image/jpeg', lastModified: Date.now() });
  } catch {
    return file;
  }
}

export interface PreparedFile {
  file?: File;
  error?: string;
}

export async function prepareFile(file: File): Promise<PreparedFile> {
  const okType = isImage(file) || file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
  if (!okType) return { error: `${file.name}: upload a photo or a PDF.` };
  const prepared = await downscaleImage(file);
  if (prepared.size > MAX_BYTES) return { error: `${file.name} is larger than ${siteConfig.maxUploadMb} MB. Try a smaller photo.` };
  return { file: prepared };
}

function safeName(name: string) {
  return name.normalize('NFKD').replace(/[^\w.-]+/g, '-').replace(/-+/g, '-').slice(-80) || 'file';
}

export async function uploadFile(file: File, folder: string): Promise<UploadedFile> {
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${safeName(file.name)}`;
  const contentType = file.type || (/\.pdf$/i.test(file.name) ? 'application/pdf' : 'application/octet-stream');
  const { error } = await supabase.storage.from(STORAGE_BUCKET).upload(path, file, { contentType, upsert: false });
  if (error) throw error;
  return { path, name: file.name, type: contentType, size: file.size };
}

export async function signedUrls(paths: string[], expiresIn = 3600): Promise<Record<string, string>> {
  const unique = [...new Set(paths.filter(Boolean))];
  if (!unique.length) return {};
  const { data, error } = await supabase.storage.from(STORAGE_BUCKET).createSignedUrls(unique, expiresIn);
  if (error || !data) return {};
  const map: Record<string, string> = {};
  for (const item of data) if (item.path && item.signedUrl) map[item.path] = item.signedUrl;
  return map;
}

export const isPdf = (f: { type: string; name: string }) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name);
