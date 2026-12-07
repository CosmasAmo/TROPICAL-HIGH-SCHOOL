import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { env } from '../config/env.js';
import { ApiError } from '../utils/errors.js';

const root = env.storage.uploadDir;

function safeFolder(folder) {
  return (
    String(folder || 'misc')
      .toLowerCase()
      .replace(/[^a-z0-9/_-]/g, '')
      .replace(/\/+/g, '/')
      .replace(/^\/|\/$/g, '') || 'misc'
  );
}

function resolveInsideRoot(relativePath) {
  const absolute = path.resolve(root, relativePath);
  const normalizedRoot = path.resolve(root);
  if (absolute !== normalizedRoot && !absolute.startsWith(`${normalizedRoot}${path.sep}`)) {
    throw new ApiError(400, 'Invalid upload path.');
  }
  return absolute;
}

export async function ensureUploadDirs() {
  try {
    await fs.mkdir(root, { recursive: true });
    for (const folder of ['school', 'news', 'gallery', 'facilities', 'programmes', 'brand', 'applications']) {
      await fs.mkdir(path.join(root, folder), { recursive: true });
    }
  } catch (err) {
    console.warn(`[storage] Notice on upload directory (${root}): ${err.message}`);
  }
}

export async function saveImage(buffer, folder = 'gallery', { maxWidth = 2000, quality = 82 } = {}) {
  const targetFolder = safeFolder(folder);
  const directory = resolveInsideRoot(targetFolder);
  await fs.mkdir(directory, { recursive: true });

  const image = sharp(buffer, { failOn: 'none' }).rotate();
  const metadata = await image.metadata();
  if (!metadata.width || !metadata.height) throw new ApiError(400, 'The uploaded image could not be read.');

  const filename = `${Date.now()}-${crypto.randomUUID()}.webp`;
  const relativePath = path.posix.join(targetFolder, filename);
  const absolutePath = resolveInsideRoot(relativePath);

  const info = await image
    .resize({ width: Math.min(maxWidth, metadata.width), withoutEnlargement: true })
    .webp({ quality, effort: 4 })
    .toFile(absolutePath);

  return {
    url: `${env.storage.uploadUrlPath}/${relativePath}`,
    publicId: relativePath,
    width: info.width,
    height: info.height,
    size: info.size,
    mimeType: 'image/webp',
  };
}

export async function saveDocument(buffer, folder = 'applications', originalName = 'document') {
  const targetFolder = safeFolder(folder);
  const directory = resolveInsideRoot(targetFolder);
  await fs.mkdir(directory, { recursive: true });

  const extension = (path.extname(originalName) || '.pdf').toLowerCase().replace(/[^a-z0-9.]/g, '');
  const safeExtension = ['.pdf', '.jpg', '.jpeg', '.png', '.webp'].includes(extension) ? extension : '.bin';
  const filename = `${Date.now()}-${crypto.randomUUID()}${safeExtension}`;
  const relativePath = path.posix.join(targetFolder, filename);
  const absolutePath = resolveInsideRoot(relativePath);
  await fs.writeFile(absolutePath, buffer, { flag: 'wx' });

  return {
    url: `${env.storage.uploadUrlPath}/${relativePath}`,
    publicId: relativePath,
    size: buffer.length,
  };
}

export async function removeFile(publicId) {
  if (!publicId) return;
  const relative = String(publicId).replace(/^\/?uploads\//, '').replace(/^\/+/, '');
  if (!relative || relative.includes('..')) return;

  const candidateRoots = [
    root,
    path.resolve(env.serverRoot, 'uploads'),
    path.resolve(process.cwd(), 'server/uploads'),
    path.resolve(process.cwd(), 'uploads'),
    path.resolve(process.cwd(), 'client/dist/uploads'),
    path.resolve(process.cwd(), 'client/public/uploads'),
    path.resolve(env.serverRoot, '../client/dist/uploads'),
    path.resolve(env.serverRoot, '../client/public/uploads'),
  ];

  const uniqueRoots = [...new Set(candidateRoots.map((r) => path.resolve(r)))];
  for (const baseRoot of uniqueRoots) {
    const target = path.resolve(baseRoot, relative);
    if (target !== baseRoot && !target.startsWith(`${baseRoot}${path.sep}`)) continue;
    try {
      await fs.unlink(target);
    } catch (error) {
      if (error.code !== 'ENOENT') console.error('[storage] Could not delete file:', target, error.message);
    }
  }
}

export function publicIdFromUrl(url) {
  if (!url) return null;
  const marker = `${env.storage.uploadUrlPath}/`;
  const index = String(url).indexOf(marker);
  return index >= 0 ? String(url).slice(index + marker.length) : null;
}
