/**
 * Convert an ISO-8601 string, HTML datetime-local value, MySQL datetime string,
 * or Date instance into a MySQL-compatible `YYYY-MM-DD HH:MM:SS` string (or null).
 */
export function toMySqlDateTime(value) {
  if (value === null || value === undefined || value === '') return null;

  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    return value.toISOString().slice(0, 19).replace('T', ' ');
  }

  const raw = String(value).trim();
  if (!raw) return null;

  // Already in MySQL DATETIME format: YYYY-MM-DD HH:MM:SS
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(raw)) {
    return raw;
  }

  // HTML datetime-local format without timezone: YYYY-MM-DDTHH:MM(:SS)?
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(raw)) {
    const normalized = raw.replace('T', ' ');
    return normalized.length === 16 ? `${normalized}:00` : normalized;
  }

  // ISO-8601 or other parseable date string
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString().slice(0, 19).replace('T', ' ');
}
