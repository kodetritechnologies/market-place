'use client';

import React from 'react';

export function AdminDataTable({
  columns,
  rows,
  emptyLabel = 'No records found.',
}: {
  columns: Array<{ key: string; header: string; render?: (row: any) => React.ReactNode }>;
  rows: any[];
  emptyLabel?: string;
}) {
  if (!rows.length) {
    return <div className="bg-surface border border-border rounded-2xl p-8 text-center text-sm text-muted">{emptyLabel}</div>;
  }

  return (
    <div className="bg-surface border border-border rounded-2xl overflow-x-auto shadow-sm">
      <table className="w-full text-left text-xs">
        <thead className="bg-[#161030] border-b border-border text-slate-400 uppercase tracking-wider">
          <tr>
            {columns.map((c) => (
              <th key={c.key} className="px-4 py-3 font-semibold whitespace-nowrap">
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border/70">
          {rows.map((row, idx) => (
            <tr key={row._id || row.key || idx} className="hover:bg-[#191236] transition-colors">
              {columns.map((c) => (
                <td key={c.key} className="px-4 py-3 text-ink align-top">
                  {c.render ? c.render(row) : String(row[c.key] ?? '-')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
