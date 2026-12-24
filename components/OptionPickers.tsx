'use client';

export function Options<T extends string | number>({ legend, name, value, options, onChange }: {
  legend: string; name: string; value: T; options: { value: T; label: string; swatch?: string }[]; onChange: (v: T) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 font-semibold">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={String(o.value)} className="opt">
            <input type="radio" name={name} checked={value === o.value} onChange={() => onChange(o.value)} />
            <span>{o.swatch && <i className="size-4 rounded-full border border-white/40" style={{ background: o.swatch }} />}{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
