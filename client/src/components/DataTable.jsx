import React from "react";

export default function DataTable({ columns, data }) {
  return (
    <div className="overflow-x-auto rounded-2xl card-border bg-white/90">
      <table className="w-full text-sm">
        <thead className="text-left text-xs uppercase tracking-[0.2em] text-slate-400">
          <tr>
            {columns.map((column) => (
              <th key={column.key} className="px-5 py-4">
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length ? (
            data.map((row, index) => (
              <tr
                key={row.id || index}
                className="border-t border-slate-100 hover:bg-slate-50/70 transition"
              >
                {columns.map((column) => (
                  <td key={column.key} className="px-5 py-4 text-slate-700">
                    {column.render ? column.render(row) : row[column.key]}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr className="border-t border-slate-100">
              <td
                colSpan={columns.length}
                className="px-5 py-6 text-center text-slate-400"
              >
                No data available
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
