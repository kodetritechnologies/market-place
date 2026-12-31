'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { adminService } from '@/services/admin/admin.service';
import {
  DEFAULT_NAVIGATION_GROUPS,
  NavigationGroup,
  NavLinkItem,
} from '@/constants/headerNav';
import { AdminAlert, AdminStatusBadge } from '@/components/admin/ui/UiPrimitives';
import { AdminDataTable } from '@/components/admin/tables/AdminDataTable';
import { formatDateTimeIN } from '@/lib/admin/format';

function createId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function toSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function emptyGroup(): NavigationGroup {
  return {
    id: createId('nav'),
    name: '',
    slug: '',
    is_active: true,
    items: [],
  };
}

function emptyLink(): NavLinkItem {
  return {
    id: createId('link'),
    label: '',
    href: '/',
    open_in_new_tab: false,
    is_active: true,
  };
}

export default function AdminCmsNavigationPage() {
  const [groups, setGroups] = useState<NavigationGroup[]>([]);
  const [isDefault, setIsDefault] = useState(true);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState<{ msg: string; type: 'success' | 'error' | 'info' } | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [draft, setDraft] = useState<NavigationGroup>(emptyGroup());

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminService.getNavigation();
      if (Array.isArray(res?.navigations) && !res.is_default) {
        setGroups(res.navigations);
        setIsDefault(false);
      } else {
        setGroups(
          DEFAULT_NAVIGATION_GROUPS.map((g) => ({
            ...g,
            created_at: g.created_at || new Date().toISOString(),
          }))
        );
        setIsDefault(true);
      }
      setUpdatedAt(res?.updated_at ?? null);
    } catch (err: any) {
      setGroups(DEFAULT_NAVIGATION_GROUPS);
      setIsDefault(true);
      setAlert({ msg: err.message || 'Could not load navigations; showing default.', type: 'error' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function persist(next: NavigationGroup[], successMsg: string) {
    setSaving(true);
    setAlert(null);
    try {
      const res = await adminService.saveNavigation(next);
      setGroups(res.navigations);
      setIsDefault(false);
      setUpdatedAt(res.updated_at);
      setAlert({ msg: successMsg, type: 'success' });
      return true;
    } catch (err: any) {
      setAlert({ msg: err.message || 'Failed to save navigation.', type: 'error' });
      return false;
    } finally {
      setSaving(false);
    }
  }

  function openCreateModal() {
    setEditingIndex(null);
    setSlugTouched(false);
    setDraft(emptyGroup());
    setModalOpen(true);
  }

  function openEditModal(group: NavigationGroup) {
    const idx = groups.findIndex((g) => g.id === group.id);
    if (idx === -1) return;
    setEditingIndex(idx);
    setSlugTouched(true);
    setDraft({
      ...group,
      is_active: group.is_active !== false,
      items: (group.items ?? []).map((l) => ({
        ...l,
        open_in_new_tab: Boolean(l.open_in_new_tab),
        is_active: l.is_active !== false,
      })),
    });
    setModalOpen(true);
  }

  function addLink() {
    setDraft((prev) => ({
      ...prev,
      items: [...prev.items, emptyLink()],
    }));
  }

  function updateLink(idx: number, patch: Partial<NavLinkItem>) {
    setDraft((prev) => ({
      ...prev,
      items: prev.items.map((l, i) => (i === idx ? { ...l, ...patch } : l)),
    }));
  }

  function removeLink(idx: number) {
    setDraft((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== idx),
    }));
  }

  function moveLink(idx: number, dir: -1 | 1) {
    setDraft((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.items.length) return prev;
      const next = [...prev.items];
      const [moved] = next.splice(idx, 1);
      next.splice(target, 0, moved);
      return { ...prev, items: next };
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const name = draft.name.trim();
    const slug = toSlug(draft.slug || name);
    if (!name || !slug) {
      setAlert({ msg: 'Name and slug are required.', type: 'error' });
      return;
    }

    const duplicate = groups.some((g, i) => i !== editingIndex && g.slug.toLowerCase() === slug);
    if (duplicate) {
      setAlert({ msg: `Slug "${slug}" already exists. Use a unique slug.`, type: 'error' });
      return;
    }

    const cleanedItems = draft.items
      .map((l) => ({
        ...l,
        label: l.label.trim(),
        href: l.href.trim(),
        open_in_new_tab: Boolean(l.open_in_new_tab),
        is_active: l.is_active !== false,
      }))
      .filter((l) => l.label && l.href);

    const savedGroup: NavigationGroup = {
      id: draft.id || createId('nav'),
      name,
      slug,
      is_active: draft.is_active !== false,
      created_at: draft.created_at || new Date().toISOString(),
      items: cleanedItems,
    };

    const next =
      editingIndex === null
        ? [...groups, savedGroup]
        : groups.map((g, i) => (i === editingIndex ? savedGroup : g));

    const ok = await persist(
      next,
      editingIndex === null
        ? `Navigation "${savedGroup.name}" created with ${cleanedItems.length} links.`
        : `Navigation "${savedGroup.name}" updated.`
    );
    if (ok) setModalOpen(false);
  }

  async function handleDelete(group: NavigationGroup) {
    const next = groups.filter((g) => g.id !== group.id);
    await persist(next, `Navigation "${group.name}" deleted.`);
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">Navigation</h1>
          <p className="text-xs text-muted">
            {isDefault
              ? 'Default "home" navigation active — save changes to persist in MongoDB.'
              : updatedAt
                ? `Last updated: ${new Date(updatedAt).toLocaleString('en-IN')}`
                : 'Manage header navigation groups (name, slug, items).'}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void persist(DEFAULT_NAVIGATION_GROUPS, 'Reset to default "home" navigation.')}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border bg-surface text-xs font-semibold text-ink hover:bg-canvas disabled:opacity-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-accent text-white text-xs font-semibold hover:opacity-95"
          >
            <Plus className="w-4 h-4" />
            Add Navigation
          </button>
        </div>
      </div>

      {alert && <AdminAlert message={alert.msg} type={alert.type} onClose={() => setAlert(null)} />}

      {/* Simple Table */}
      {loading ? (
        <div className="text-sm text-muted py-6">Loading navigations...</div>
      ) : (
        <AdminDataTable
          rows={groups}
          emptyLabel="No navigation menus created yet."
          columns={[
            {
              key: 'name',
              header: 'Name',
              render: (g: NavigationGroup) => (
                <span className="font-semibold text-ink">{g.name}</span>
              ),
            },
            {
              key: 'slug',
              header: 'Slug',
              render: (g: NavigationGroup) => (
                <span className="font-mono text-xs px-2 py-0.5 rounded bg-canvas border border-border text-muted">
                  {g.slug}
                </span>
              ),
            },
            {
              key: 'created_at',
              header: 'Created At',
              render: (g: NavigationGroup) => {
                const rawDate = g.created_at || updatedAt;
                return (
                  <span className="text-xs text-muted whitespace-nowrap">
                    {rawDate ? formatDateTimeIN(rawDate) : 'Default'}
                  </span>
                );
              },
            },
            {
              key: 'status',
              header: 'Status',
              render: (g: NavigationGroup) => (
                <AdminStatusBadge status={g.is_active === false ? 'hidden' : 'active'} />
              ),
            },
            {
              key: 'actions',
              header: 'Actions',
              render: (g: NavigationGroup) => (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditModal(g)}
                    disabled={saving}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-border bg-canvas text-[11px] font-semibold text-ink hover:border-accent"
                  >
                    <Pencil className="w-3 h-3" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(g)}
                    disabled={saving}
                    title="Delete"
                    aria-label="Delete"
                    className="p-1.5 rounded-lg border border-border bg-canvas text-rose-600 hover:bg-rose-50 disabled:opacity-40"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ),
            },
          ]}
        />
      )}

      {/* Modal: Name, Slug, Items */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 backdrop-enter"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-surface border border-border rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-lift overflow-hidden modal-enter">
            <div className="px-5 py-4 border-b border-border flex items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-base text-ink">
                  {editingIndex === null ? 'Add Navigation' : `Edit Navigation: ${draft.name || draft.slug}`}
                </h2>
                <p className="text-xs text-muted">
                  Name, Slug aur iske andar jitne chahe utne header links add karein.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-muted hover:text-ink hover:bg-canvas"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="flex flex-col flex-1 overflow-hidden">
              <div className="p-5 space-y-4 overflow-y-auto">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-ink">Name *</label>
                    <input
                      required
                      type="text"
                      value={draft.name}
                      onChange={(e) => {
                        const val = e.target.value;
                        setDraft((d) => ({
                          ...d,
                          name: val,
                          slug: slugTouched ? d.slug : toSlug(val),
                        }));
                      }}
                      placeholder="Home"
                      className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-xs text-ink"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-ink">Slug *</label>
                    <input
                      required
                      type="text"
                      value={draft.slug}
                      onChange={(e) => {
                        setSlugTouched(true);
                        setDraft((d) => ({ ...d, slug: toSlug(e.target.value) }));
                      }}
                      placeholder="home"
                      className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-xs font-mono text-ink"
                    />
                  </div>
                </div>

                <label className="inline-flex items-center gap-2 text-xs text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.is_active !== false}
                    onChange={(e) => setDraft((d) => ({ ...d, is_active: e.target.checked }))}
                  />
                  Active
                </label>

                <div className="pt-3 border-t border-border space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-ink">
                      Items ({draft.items.length})
                    </h3>
                    <button
                      type="button"
                      onClick={addLink}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-marigold-soft text-marigold-dark text-xs font-semibold hover:bg-marigold hover:text-white transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Link
                    </button>
                  </div>

                  {draft.items.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-border bg-canvas p-4 text-center text-xs text-muted">
                      No links yet. Click &ldquo;Add Link&rdquo; to add items.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {draft.items.map((link, idx) => (
                        <div
                          key={link.id}
                          className="rounded-xl border border-border bg-canvas p-3 space-y-2"
                        >
                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                            <input
                              required
                              type="text"
                              value={link.label}
                              onChange={(e) => updateLink(idx, { label: e.target.value })}
                              placeholder="Label (e.g. Vendors)"
                              className="sm:col-span-4 px-2.5 py-1.5 rounded-lg border border-border bg-surface text-xs text-ink"
                            />
                            <input
                              required
                              type="text"
                              value={link.href}
                              onChange={(e) => updateLink(idx, { href: e.target.value })}
                              placeholder="/vendors"
                              className="sm:col-span-5 px-2.5 py-1.5 rounded-lg border border-border bg-surface text-xs font-mono text-ink"
                            />
                            <div className="sm:col-span-3 flex items-center justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => moveLink(idx, -1)}
                                disabled={idx === 0}
                                className="p-1.5 rounded-lg border border-border bg-surface text-muted hover:text-ink disabled:opacity-30"
                                title="Move up"
                              >
                                <ArrowUp className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => moveLink(idx, 1)}
                                disabled={idx === draft.items.length - 1}
                                className="p-1.5 rounded-lg border border-border bg-surface text-muted hover:text-ink disabled:opacity-30"
                                title="Move down"
                              >
                                <ArrowDown className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => removeLink(idx)}
                                className="p-1.5 rounded-lg border border-border bg-surface text-rose-600 hover:bg-rose-50"
                                title="Remove"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                          <div className="flex items-center gap-4 text-[11px] text-muted">
                            <label className="inline-flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={link.is_active !== false}
                                onChange={(e) => updateLink(idx, { is_active: e.target.checked })}
                              />
                              Visible
                            </label>
                            <label className="inline-flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={Boolean(link.open_in_new_tab)}
                                onChange={(e) => updateLink(idx, { open_in_new_tab: e.target.checked })}
                              />
                              <ExternalLink className="w-3 h-3" />
                              New tab
                            </label>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="px-5 py-3.5 border-t border-border bg-canvas/50 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-border bg-surface text-xs font-semibold text-ink"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-lg bg-accent text-white text-xs font-semibold disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Navigation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
