import slugify from 'slugify';

export function makeSlug(value, fallback = 'item') {
  const slug = slugify(String(value || ''), { lower: true, strict: true, trim: true });
  return slug || fallback;
}

export async function uniqueSlug(base, isTaken, fallback = 'item') {
  const root = makeSlug(base, fallback);
  let candidate = root;
  let suffix = 2;
  while (await isTaken(candidate)) {
    candidate = `${root}-${suffix}`;
    suffix += 1;
  }
  return candidate;
}
