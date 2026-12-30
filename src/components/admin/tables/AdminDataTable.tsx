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
    return (
      <div className="bg-surface border border-border rounded-2xl p-8 text-center text-sm text-muted">
        {emptyLabel}
      </div>
    );
  }

  return (
    <div className="bg-surface border border-border rounded-2xl overflow-x-auto shadow-soft">
      <table className="w-full text-left text-xs">
        <thead className="bg-surface-elevated border-b border-border text-muted uppercase tracking-[0.12em]">
          <tr>
            {columns.map((c) => (
              <th key={c.key} className="px-4 py-3 font-semibold whitespace-nowrap">
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((row, idx) => (
            <tr key={row._id || row.key || idx} className="hover:bg-sand/60 transition-colors">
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
