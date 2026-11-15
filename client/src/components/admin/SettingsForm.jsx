import { useEffect, useMemo, useState } from 'react';
import { Loader2, RotateCcw, Save } from 'lucide-react';
import { toast } from 'sonner';
import { api, apiMessage } from '../../lib/api';
import { useSettings } from '../../contexts/SettingsContext';
import { SETTINGS_FIELDS } from '../../lib/contentFields';
import { cn } from '../../lib/utils';
import { HelpNote } from './AdminUI';
import { DynamicField } from './ListEditor';

function pick(source, keys) {
  return keys.reduce((accumulator, key) => {
    const value = source?.[key];
    accumulator[key] = value && typeof value === 'object' ? JSON.parse(JSON.stringify(value)) : value ?? {};
    return accumulator;
  }, {});
}

export default function SettingsForm({ keys, sections = null, onSaved, note = null }) {
  const { settings, loading, reload } = useSettings();
  const [values, setValues] = useState({});
  const [saving, setSaving] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const groups = useMemo(() => {
    if (sections?.length) return sections;
    return [{ key: null, label: null, keys }];
  }, [sections, keys]);

  const allKeys = useMemo(() => groups.flatMap((group) => group.keys || (group.key ? [group.key] : [])), [groups]);

  useEffect(() => {
    if (loading) return;
    setValues(pick(settings, allKeys));
    setHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, settings]);

  const dirty = useMemo(() => {
    if (!hydrated) return false;
    return allKeys.some((key) => JSON.stringify(values[key] || {}) !== JSON.stringify(settings?.[key] || {}));
  }, [values, settings, allKeys, hydrated]);

  const update = (key, fieldKey, value) => {
    setValues((current) => ({
      ...current,
      [key]: { ...(current[key] || {}), [fieldKey]: value },
    }));
  };

  const reset = () => {
    setValues(pick(settings, allKeys));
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
      toast.success('Website content saved.');
      if (data.data?.settings) setValues(pick(data.data.settings, allKeys));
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
        <span className="mt-3 text-xs">Loading content…</span>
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
              </header>
            ) : null}
            <div className="space-y-6 p-5">
              {groupKeys.map((key) => {
                const fields = SETTINGS_FIELDS[key] || [];
                const value = values[key] || {};
                return (
                  <div key={key} className="space-y-4">
                    {groups.length === 1 && !group.label ? null : (
                      <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-forest-900/35">
                        {key.replaceAll('_', ' ')}
                      </p>
                    )}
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
        <p className="text-xs text-forest-900/50">
          {dirty ? 'You have unsaved changes.' : 'All changes are saved.'}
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
