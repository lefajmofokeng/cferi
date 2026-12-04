"use client";

export type JobDocument = { label: string; required: boolean };

const SUGGESTED_DOCUMENTS = [
  "CV",
  "Academic records",
  "ID copy",
  "Tax certificate",
  "Proof of address",
];

// Trims labels and drops rows with no label before saving.
export function cleanDocuments(documents: JobDocument[]): JobDocument[] {
  return documents
    .map((d) => ({ ...d, label: d.label.trim() }))
    .filter((d) => d.label);
}

export default function JobDocumentsEditor({
  value,
  onChange,
}: {
  value: JobDocument[];
  onChange: (documents: JobDocument[]) => void;
}) {
  function update(index: number, patch: Partial<JobDocument>) {
    onChange(value.map((d, i) => (i === index ? { ...d, ...patch } : d)));
  }

  function remove(index: number) {
    onChange(value.filter((_, i) => i !== index));
  }

  function add(label = "") {
    onChange([...value, { label, required: true }]);
  }

  const remainingSuggestions = SUGGESTED_DOCUMENTS.filter(
    (label) => !value.some((d) => d.label.trim().toLowerCase() === label.toLowerCase())
  );

  return (
    <div className="space-y-3">
      <div>
        <label className="block text-sm font-medium">Documents Required</label>
        <p className="text-xs text-gray-500">
          Applicants upload one file for each document listed here.
        </p>
      </div>

      {value.map((doc, i) => (
        <div key={i} className="flex items-center gap-3 border border-gray-200 rounded p-3">
          <input
            type="text"
            placeholder="Document name (e.g. Academic records)"
            value={doc.label}
            onChange={(e) => update(i, { label: e.target.value })}
            className="flex-1 border border-gray-300 rounded px-3 py-2 text-sm"
          />
          <label className="flex items-center gap-1.5 text-sm whitespace-nowrap">
            <input
              type="checkbox"
              checked={doc.required}
              onChange={(e) => update(i, { required: e.target.checked })}
            />
            Required
          </label>
          <button
            type="button"
            onClick={() => remove(i)}
            className="text-sm text-red-600 px-2"
          >
            Remove
          </button>
        </div>
      ))}

      <div className="flex flex-wrap gap-2">
        {remainingSuggestions.map((label) => (
          <button
            key={label}
            type="button"
            onClick={() => add(label)}
            className="text-xs border border-gray-300 rounded px-3 py-1.5 hover:bg-gray-50"
          >
            + {label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => add()}
          className="text-xs border border-gray-300 rounded px-3 py-1.5 hover:bg-gray-50"
        >
          + Custom document
        </button>
      </div>
    </div>
  );
}