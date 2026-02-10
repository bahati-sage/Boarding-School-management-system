import React, { useEffect, useMemo, useState } from "react";

export default function StudentSearchSelect({
  students,
  selectedId,
  onSelect,
  placeholder = "Search student",
  disabled = false
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const selected = students.find((student) => student._id === selectedId);
    if (selected) {
      setQuery(`${selected.firstName} ${selected.lastName}`);
    }
  }, [selectedId, students]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return students.slice(0, 8);
    return students.filter((student) => {
      const name = `${student.firstName} ${student.lastName}`.toLowerCase();
      return (
        name.includes(term) ||
        student.admissionNo?.toLowerCase().includes(term) ||
        student.grade?.toLowerCase().includes(term)
      );
    });
  }, [students, query]);

  const handleSelect = (student) => {
    setQuery(`${student.firstName} ${student.lastName}`);
    onSelect(student._id);
    setOpen(false);
  };

  return (
    <div className="relative">
      <input
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        placeholder={placeholder}
        disabled={disabled}
        className="w-full rounded-xl border border-slate-200 px-4 py-2"
      />
      {open && !disabled ? (
        <div className="absolute z-20 mt-2 w-full rounded-2xl border border-slate-200 bg-white shadow-soft max-h-64 overflow-auto">
          {filtered.length ? (
            filtered.map((student) => (
              <button
                key={student._id}
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => handleSelect(student)}
                className="w-full text-left px-4 py-2 hover:bg-slate-50"
              >
                <p className="text-sm font-semibold text-ink">
                  {student.firstName} {student.lastName}
                </p>
                <p className="text-xs text-slate-500">
                  {student.admissionNo || "-"} · {student.grade || "-"}
                </p>
              </button>
            ))
          ) : (
            <div className="px-4 py-3 text-sm text-slate-400">No matching students</div>
          )}
        </div>
      ) : null}
    </div>
  );
}
