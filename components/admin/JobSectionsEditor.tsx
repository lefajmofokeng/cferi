"use client";

export type JobSection = { title: string; content: string };

const SUGGESTED_TITLES = ["Nice to haves", "How to apply"];

// Drops sections that are completely empty before saving.
export function cleanSections(sections: JobSection[]): JobSection[] {
  return sections.filter((s) => s.title.trim() || s.content.trim());
}

export default function JobSectionsEditor({
  value,
  onChange,
}: {
  value: JobSection[];
  onChange: (sections: JobSection[]) => void;
}) {
  function update(index: number, patch: Partial<JobSection>) {
    onChange(value.map((s, i) => (i === index ? { ...s, ...patch } : s)));
  }

  function remove(index: number) {
    onChange(value.filter((_, i) => i !== index));
  }

  function add(title = "") {
    onChange([...value, { title, content: "" }]);
  }

  const remainingSuggestions = SUGGESTED_TITLES.filter(
    (t) => !value.some((s) => s.title === t)
  );

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium">Extra Sections</label>

      {value.map((section, i) => (
        <div key={i} className="border border-gray-200 rounded p-3 space-y-2">
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Section title (e.g. Nice to haves)"
              value={section.title}
              onChange={(e) => update(i, { title: e.target.value })}
              className="flex-1 border border-gray-300 rounded px-3 py-2 text-sm"
            />
            <button
              type="button"
              onClick={() => remove(i)}
              className="text-sm text-red-600 px-2"
            >
              Remove
            </button>
          </div>
          <textarea
            rows={4}
            placeholder="Section content (leave blank to fill in later)"
            value={section.content}
            onChange={(e) => update(i, { content: e.target.value })}
            className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
          />
        </div>
      ))}

      <div className="flex flex-wrap gap-2">
        {remainingSuggestions.map((title) => (
          <button
            key={title}
            type="button"
            onClick={() => add(title)}
            className="text-xs border border-gray-300 rounded px-3 py-1.5 hover:bg-gray-50"
          >
            + {title}
          </button>
        ))}
        <button
          type="button"
          onClick={() => add()}
          className="text-xs border border-gray-300 rounded px-3 py-1.5 hover:bg-gray-50"
        >
          + Custom section
        </button>
      </div>
    </div>
  );
}