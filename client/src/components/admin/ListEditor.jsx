import { useState } from 'react';
import { ArrowDown, ArrowUp, ChevronDown, ChevronRight, GripVertical, Plus, Trash2 } from 'lucide-react';
import { cn } from '../../lib/utils';
import { ICON_OPTIONS } from '../../lib/constants';
import IconBadge from '../public/IconBadge';
import { ImageField } from './MediaPicker';

function move(items, from, to) {
  if (to < 0 || to >= items.length) return items;
  const next = [...items];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export function DynamicField({ field, value, onChange, idPrefix = '' }) {
  const id = `${idPrefix}${field.key}`;
  const common = {
    id,
    value: value ?? '',
    onChange: (event) => onChange(event.target.value),
    placeholder: field.placeholder || '',
    className: 'admin-input',
  };

  if (field.type === 'textarea') {
    return (
      <div>
        {field.label ? (
          <label htmlFor={id} className="admin-label">
            {field.label}
          </label>
        ) : null}
        <textarea
          {...common}
          rows={field.rows || 4}
          onChange={(event) => onChange(event.target.value)}
        />
        {field.hint ? <p className="mt-1.5 text-xs leading-5 text-forest-900/45">{field.hint}</p> : null}
      </div>
    );
  }

  if (field.type === 'select') {
    return (
      <div>
        {field.label ? (
          <label htmlFor={id} className="admin-label">
            {field.label}
          </label>
        ) : null}
        <select {...common} onChange={(event) => onChange(event.target.value)}>
          {(field.options || []).map((option) => {
            const item = typeof option === 'string' ? { value: option, label: option } : option;
            return (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            );
          })}
        </select>
        {field.hint ? <p className="mt-1.5 text-xs leading-5 text-forest-900/45">{field.hint}</p> : null}
      </div>
    );
  }

  if (field.type === 'icon') {
    return (
      <div>
        {field.label ? (
          <label htmlFor={id} className="admin-label">
            {field.label}
          </label>
        ) : null}
        <div className="flex items-center gap-3">
          <IconBadge name={value} />
          <select {...common} onChange={(event) => onChange(event.target.value)}>
            {ICON_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>
    );
  }

  if (field.type === 'image') {
    return (
      <ImageField
        label={field.label}
        value={value || ''}
        onChange={onChange}
        folder={field.folder || 'school'}
        hint={field.hint}
      />
    );
  }

  if (field.type === 'list') {
    return (
      <ListEditor
        label={field.label}
        hint={field.hint}
        items={Array.isArray(value) ? value : []}
        onChange={onChange}
        placeholder={field.placeholder || 'Add an item'}
        addLabel={field.addLabel || 'Add item'}
        numbered={Boolean(field.numbered)}
      />
    );
  }

  if (field.type === 'objectList') {
    return (
      <ObjectListEditor
        label={field.label}
        hint={field.hint}
        items={Array.isArray(value) ? value : []}
        onChange={onChange}
        fields={field.fields || []}
        itemLabel={field.itemLabel || 'Item'}
        addLabel={field.addLabel || 'Add item'}
        collapsible={Boolean(field.collapsible)}
        summaryKey={field.summaryKey}
        imageKey={field.imageKey}
      />
    );
  }

  if (field.type === 'url') {
    return (
      <div>
        {field.label ? (
          <label htmlFor={id} className="admin-label">
            {field.label}
          </label>
        ) : null}
        <input {...common} type="text" inputMode="url" onChange={(event) => onChange(event.target.value)} />
        {field.hint ? <p className="mt-1.5 text-xs leading-5 text-forest-900/45">{field.hint}</p> : null}
      </div>
    );
  }

  if (field.type === 'number') {
    return (
      <div>
        {field.label ? (
          <label htmlFor={id} className="admin-label">
            {field.label}
          </label>
        ) : null}
        <input
          {...common}
          type="number"
          value={value ?? ''}
          onChange={(event) => onChange(event.target.value === '' ? '' : Number(event.target.value))}
        />
        {field.hint ? <p className="mt-1.5 text-xs leading-5 text-forest-900/45">{field.hint}</p> : null}
      </div>
    );
  }

  return (
    <div>
      {field.label ? (
        <label htmlFor={id} className="admin-label">
          {field.label}
        </label>
      ) : null}
      <input {...common} type={field.type === 'email' ? 'email' : 'text'} onChange={(event) => onChange(event.target.value)} />
      {field.hint ? <p className="mt-1.5 text-xs leading-5 text-forest-900/45">{field.hint}</p> : null}
    </div>
  );
}

export function ListEditor({
  label,
  hint,
  items = [],
  onChange,
  placeholder = 'Add an item',
  addLabel = 'Add item',
  numbered = false,
  className,
}) {
  const update = (index, value) => {
    const next = [...items];
    next[index] = value;
    onChange(next);
  };

  return (
    <div className={className}>
      {label ? <span className="admin-label">{label}</span> : null}
      <div className="space-y-2">
        {items.map((item, index) => (
          <div key={index} className="flex items-start gap-2">
            <span className="mt-2.5 grid h-6 w-6 shrink-0 place-items-center text-[0.68rem] font-semibold text-forest-900/35">
              {numbered ? index + 1 : <GripVertical className="h-4 w-4" aria-hidden="true" />}
            </span>
            <input
              type="text"
              value={item}
              onChange={(event) => update(index, event.target.value)}
              placeholder={placeholder}
              className="admin-input"
              aria-label={`${label || 'Item'} ${index + 1}`}
            />
            <div className="flex shrink-0 gap-0.5 pt-0.5">
              <button
                type="button"
                onClick={() => onChange(move(items, index, index - 1))}
                disabled={index === 0}
                className="grid h-8 w-8 place-items-center rounded-lg text-forest-900/40 transition hover:bg-forest-50 hover:text-forest-900 disabled:opacity-25"
                aria-label="Move up"
              >
                <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onChange(move(items, index, index + 1))}
                disabled={index === items.length - 1}
                className="grid h-8 w-8 place-items-center rounded-lg text-forest-900/40 transition hover:bg-forest-50 hover:text-forest-900 disabled:opacity-25"
                aria-label="Move down"
              >
                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}
                className="grid h-8 w-8 place-items-center rounded-lg text-forest-900/35 transition hover:bg-red-50 hover:text-red-600"
                aria-label="Remove item"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => onChange([...items, ''])}
        className={cn('btn-outline btn-sm mt-2', items.length === 0 && 'mt-0')}
      >
        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        {addLabel}
      </button>
      {hint ? <p className="mt-1.5 text-xs leading-5 text-forest-900/45">{hint}</p> : null}
    </div>
  );
}

export function ObjectListEditor({
  label,
  hint,
  items = [],
  onChange,
  fields = [],
  itemLabel = 'Item',
  addLabel = 'Add item',
  collapsible = false,
  summaryKey = null,
  imageKey = null,
}) {
  const [openIndices, setOpenIndices] = useState(() => new Set([0]));

  const toggleOpen = (index) => {
    setOpenIndices((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const blank = () =>
    fields.reduce((accumulator, field) => {
      accumulator[field.key] = field.defaultValue ?? (field.type === 'number' ? 0 : '');
      return accumulator;
    }, {});

  const updateItem = (index, key, value) => {
    const next = items.map((item, itemIndex) => (itemIndex === index ? { ...item, [key]: value } : item));
    onChange(next);
  };

  const addItem = () => {
    const nextIndex = items.length;
    onChange([...items, blank()]);
    if (collapsible) {
      setOpenIndices((prev) => new Set([...prev, nextIndex]));
    }
  };

  return (
    <div>
      {label ? <span className="admin-label">{label}</span> : null}
      <div className="space-y-3">
        {items.map((item, index) => {
          const isOpen = !collapsible || openIndices.has(index);
          const summaryText =
            (summaryKey && item?.[summaryKey]) || item?.headline || item?.title || item?.classLabel || item?.label || '';
          const thumbUrl = (imageKey && item?.[imageKey]) || item?.imageUrl || item?.image_url || '';

          return (
            <div key={index} className="overflow-hidden rounded-2xl border border-forest-900/10 bg-forest-50/30">
              <div className="flex items-center justify-between gap-3 px-4 py-3">
                <button
                  type="button"
                  onClick={() => collapsible && toggleOpen(index)}
                  className={cn(
                    'flex min-w-0 flex-1 items-center gap-3 text-left',
                    collapsible ? 'cursor-pointer' : 'cursor-default',
                  )}
                >
                  {collapsible ? (
                    <span className="text-forest-900/45">
                      {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                    </span>
                  ) : null}
                  {thumbUrl ? (
                    <img
                      src={thumbUrl}
                      alt=""
                      className="h-10 w-14 shrink-0 rounded-lg border border-forest-900/10 object-cover"
                    />
                  ) : null}
                  <div className="min-w-0">
                    <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-forest-700">
                      {itemLabel} {index + 1}
                    </p>
                    {summaryText ? (
                      <p className="truncate text-sm font-medium text-forest-950">{summaryText}</p>
                    ) : null}
                  </div>
                </button>
                <div className="flex shrink-0 gap-0.5">
                  <button
                    type="button"
                    onClick={() => onChange(move(items, index, index - 1))}
                    disabled={index === 0}
                    className="grid h-8 w-8 place-items-center rounded-lg text-forest-900/40 hover:bg-white hover:text-forest-900 disabled:opacity-25"
                    aria-label="Move up"
                  >
                    <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onChange(move(items, index, index + 1))}
                    disabled={index === items.length - 1}
                    className="grid h-8 w-8 place-items-center rounded-lg text-forest-900/40 hover:bg-white hover:text-forest-900 disabled:opacity-25"
                    aria-label="Move down"
                  >
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}
                    className="grid h-8 w-8 place-items-center rounded-lg text-forest-900/35 hover:bg-red-50 hover:text-red-600"
                    aria-label="Remove item"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
              {isOpen ? (
                <div className={cn('grid gap-3 border-t border-forest-900/10 bg-white/80 p-4', fields.length > 2 ? 'sm:grid-cols-2' : '')}>
                  {fields.map((field) => (
                    <div
                      key={field.key}
                      className={field.fullWidth || field.type === 'textarea' || field.type === 'image' ? 'sm:col-span-2' : ''}
                    >
                      <DynamicField
                        field={field}
                        value={item?.[field.key]}
                        onChange={(value) => updateItem(index, field.key, value)}
                        idPrefix={`list-${index}-`}
                      />
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
      <button type="button" onClick={addItem} className="btn-outline btn-sm mt-3">
        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        {addLabel}
      </button>
      {hint ? <p className="mt-1.5 text-xs leading-5 text-forest-900/45">{hint}</p> : null}
    </div>
  );
}
