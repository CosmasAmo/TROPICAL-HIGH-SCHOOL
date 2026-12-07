import { useEffect, useMemo, useState } from 'react';
import { Loader2, RotateCcw, Save } from 'lucide-react';
import { toast } from 'sonner';
import { api, apiMessage } from '../../lib/api';
import { useSettings } from '../../contexts/SettingsContext';
import { SETTINGS_FIELDS } from '../../lib/contentFields';
import { PAGE_DEFAULTS, withDefaults } from '../../lib/pageDefaults';
import { cn } from '../../lib/utils';
import { HelpNote } from './AdminUI';
import { DynamicField } from './ListEditor';

function hydrateKeys(source, keys) {
  return keys.reduce((accumulator, key) => {
    const raw = source?.[key];
    const hasDefaults = Boolean(PAGE_DEFAULTS[key]);
    const resolved = hasDefaults
      ? withDefaults(key, raw)
      : raw && typeof raw === 'object'
        ? raw
        : {};
    accumulator[key] = JSON.parse(JSON.stringify(resolved));
    return accumulator;
  }, {});
}

export default function SettingsForm({ keys, sections = null, onSaved, note = null }) {
  const { settings, contact, socials, loading, reload } = useSettings();
  const effectiveSource = useMemo(
    () => ({
      ...(settings || {}),
      contact_details: contact || settings?.contact_details || {},
      social_links: socials || settings?.social_links || {},
    }),
    [settings, contact, socials],
  );
  const [values, setValues] = useState({});
  const [baseline, setBaseline] = useState({});
  const [saving, setSaving] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const groups = useMemo(() => {
    if (sections?.length) return sections;
    return [{ key: null, label: null, keys }];
  }, [sections, keys]);

  const allKeys = useMemo(
    () => groups.flatMap((group) => group.keys || (group.key ? [group.key] : [])),
    [groups],
  );
  const keysSignature = allKeys.join('|');

  useEffect(() => {
    if (loading) return;
    const initial = hydrateKeys(effectiveSource, allKeys);
    setValues(initial);
    setBaseline(initial);
    setHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, effectiveSource, keysSignature]);

  const dirty = useMemo(() => {
    if (!hydrated) return false;
    return allKeys.some((key) => JSON.stringify(values[key] || {}) !== JSON.stringify(baseline[key] || {}));
  }, [values, baseline, allKeys, hydrated]);

  const update = (key, fieldKey, value) => {
    setValues((current) => ({
      ...current,
      [key]: { ...(current[key] || {}), [fieldKey]: value },
    }));
  };

  const reset = () => {
    setValues(JSON.parse(JSON.stringify(baseline)));
    toast.message('Changes discarded.');
  };

  const save = async () => {
    setSaving(true);
    try {
      const payload = allKeys.reduce((accumulator, key) => {
        accumulator[key] = values[key] || {};
        return accumulator;
      }, {});
      const { data } = await api.put('/settings', { settings: payload });
      toast.success('Saved! Your changes are now live on the website.');
      if (data.data?.settings) {
        const next = hydrateKeys(data.data.settings, allKeys);
        setValues(next);
        setBaseline(next);
      }
      await reload({ quiet: true });
      onSaved?.(data.data?.settings);
    } catch (error) {
      toast.error(apiMessage(error, 'The content could not be saved. Please review the fields.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading && !hydrated) {
    return (
      <div className="grid place-items-center rounded-2xl border border-forest-900/10 bg-white py-20 text-forest-900/45">
        <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
        <span className="mt-3 text-xs">Loading live page content…</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {note ? <HelpNote>{note}</HelpNote> : null}

      {groups.map((group) => {
        const groupKeys = group.keys || [group.key];
        return (
          <section key={group.key || group.label || 'content'} className="admin-card overflow-hidden">
            {group.label ? (
              <header className="border-b border-forest-900/10 bg-forest-50/40 px-5 py-4">
                <h2 className="font-sans text-sm font-semibold text-forest-950">{group.label}</h2>
                {group.description ? (
                  <p className="mt-0.5 text-xs text-forest-900/55">{group.description}</p>
                ) : null}
              </header>
            ) : null}
            <div className="space-y-6 p-5">
              {groupKeys.map((key) => {
                const fields = SETTINGS_FIELDS[key] || [];
                const value = values[key] || {};
                return (
                  <div key={key} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      {fields.map((field) => (
                        <div
                          key={field.key}
                          className={cn(
                            field.fullWidth || ['textarea', 'image', 'objectList', 'list'].includes(field.type)
                              ? 'sm:col-span-2'
                              : '',
                          )}
                        >
                          <DynamicField
                            field={field}
                            value={value[field.key]}
                            onChange={(next) => update(key, field.key, next)}
                            idPrefix={`${key}-`}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}

      <div className="sticky bottom-3 z-20 flex flex-col gap-3 rounded-2xl border border-forest-900/10 bg-white/95 px-4 py-3 shadow-lift backdrop-blur sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs font-medium text-forest-900/60">
          {dirty ? 'You have unsaved changes — click Save changes to publish them live.' : 'All changes are saved and live.'}
        </p>
        <div className="flex gap-2">
          <button type="button" onClick={reset} disabled={!dirty || saving} className="btn-outline btn-sm">
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Discard
          </button>
          <button type="button" onClick={save} disabled={saving || !dirty} className="btn-primary btn-sm">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Save className="h-4 w-4" aria-hidden="true" />}
            Save changes
          </button>
        </div>
      </div>
    </div>
  );
}
