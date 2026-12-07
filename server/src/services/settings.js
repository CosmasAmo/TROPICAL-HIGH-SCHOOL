import { query, parseJson } from '../config/db.js';

export const SETTING_GROUPS = {
  site_identity: 'branding',
  home_slider: 'homepage',
  home_hero: 'homepage',
  home_stats: 'homepage',
  welcome: 'homepage',
  home_about: 'homepage',
  why_choose: 'homepage',
  home_school_life: 'homepage',
  home_cta: 'homepage',
  contact_details: 'contact',
  social_links: 'contact',
  footer: 'footer',
  seo_defaults: 'seo',
  about_page: 'about',
  academics_page: 'academics',
  admissions_page: 'admissions',
  school_life_page: 'school-life',
  facilities_page: 'facilities',
  gallery_page: 'gallery',
  news_page: 'news',
  events_page: 'events',
  contact_page: 'contact',
};

export async function getAllSettings() {
  const rows = await query('SELECT setting_key, setting_value, setting_group, updated_at FROM site_settings ORDER BY setting_key');
  const settings = {};
  for (const row of rows) {
    settings[row.setting_key] = parseJson(row.setting_value, row.setting_value);
  }
  return settings;
}

export async function getSetting(key, fallback = null) {
  const rows = await query('SELECT setting_value FROM site_settings WHERE setting_key = ? LIMIT 1', [key]);
  if (rows.length === 0) return fallback;
  return parseJson(rows[0].setting_value, fallback);
}

export async function upsertSettings(connection, settings, userId = null) {
  const keys = Object.keys(settings);
  for (const key of keys) {
    const value = settings[key];
    const group = SETTING_GROUPS[key] || 'general';
    const serialized = typeof value === 'string' ? JSON.stringify(value) : JSON.stringify(value ?? null);
    await connection.execute(
      `INSERT INTO site_settings (setting_key, setting_value, setting_group, updated_by)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), setting_group = VALUES(setting_group), updated_by = VALUES(updated_by)`,
      [key, serialized, group, userId],
    );
  }
  return keys.length;
}
