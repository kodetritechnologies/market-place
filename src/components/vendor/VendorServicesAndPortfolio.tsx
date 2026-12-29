'use client';

import React, { useState } from 'react';
import { marketplaceService } from '@/services/marketplace.service';
import { formatINR, resolveMediaUrl } from '@/lib/format';
import { PRICING_MODEL_LABELS } from '@/constants/navigation';
import { StatusBadge } from '@/components/ui/UiPrimitives';

export function VendorServicesAndPortfolio({
  vendorId,
  categories,
  services,
  portfolio,
  onRefresh,
  onToast,
}: {
  vendorId: string;
  categories: any[];
  services: any[];
  portfolio: any[];
  onRefresh: () => Promise<void>;
  onToast: (msg: string, type?: 'info' | 'success' | 'error') => void;
}) {
  const [svcForm, setSvcForm] = useState({
    category_id: categories[0]?._id ?? '',
    title: '',
    description: '',
    pricing_model: 'fixed_price',
    base_price_rupees: '45000',
    pricing_disclosures: 'GST 18% additional; outstation travel extra',
  });

  const [pkgTargetId, setPkgTargetId] = useState<string>('');
  const [pkgForm, setPkgForm] = useState({
    package_name: '',
    description: '',
    price_rupees: '75000',
    duration: 'Full Day (12 hrs)',
    professionals_count: '4',
    inclusions: 'Full event coverage, Edited digital gallery',
    terms: '30% advance to confirm date',
  });

  const [portForm, setPortForm] = useState({
    title: '',
    description: '',
    event_category: 'Wedding',
    event_location: 'Vijay Nagar, Indore',
    uploadedUrl: '',
  });
  const [uploading, setUploading] = useState(false);

  async function handleCreateService(e: React.FormEvent) {
    e.preventDefault();
    try {
      await marketplaceService.createService(vendorId, {
        category_id: svcForm.category_id || categories[0]?._id,
        title: svcForm.title,
        description: svcForm.description,
        pricing_model: svcForm.pricing_model,
        base_price_paise: Math.round(Number(svcForm.base_price_rupees || 0) * 100),
        tax_rate_bps: 1800,
        pricing_disclosures: svcForm.pricing_disclosures,
      });
      setSvcForm((s) => ({ ...s, title: '', description: '' }));
      onToast('Service added and starting price synced!', 'success');
      await onRefresh();
    } catch (err: any) {
      onToast(err.message || 'Failed to add service', 'error');
    }
  }

  async function handleCreatePackage(e: React.FormEvent) {
    e.preventDefault();
    if (!pkgTargetId) return;
    try {
      await marketplaceService.createPackage(pkgTargetId, {
        package_name: pkgForm.package_name,
        description: pkgForm.description,
        price_paise: Math.round(Number(pkgForm.price_rupees || 0) * 100),
        pricing_unit: 'fixed_price',
        duration: pkgForm.duration,
        professionals_count: Number(pkgForm.professionals_count || 2),
        inclusions: pkgForm.inclusions.split(',').map((s) => s.trim()).filter(Boolean),
        terms: pkgForm.terms,
        tax_rate_bps: 1800,
      });
      setPkgTargetId('');
      setPkgForm((p) => ({ ...p, package_name: '', description: '' }));
      onToast('Package tier created cleanly!', 'success');
      await onRefresh();
    } catch (err: any) {
      onToast(err.message || 'Failed to add package', 'error');
    }
  }

  async function handlePortfolioFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await marketplaceService.uploadFile(file, 'portfolio', 'public', vendorId);
      setPortForm((p) => ({ ...p, uploadedUrl: uploaded.url }));
      onToast('Vendor portfolio media uploaded cleanly!', 'success');
    } catch (err: any) {
      onToast(err.message || 'Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  }

  async function handleCreatePortfolio(e: React.FormEvent) {
    e.preventDefault();
    if (!portForm.uploadedUrl) {
      onToast('Upload an authentic image/video from your work first', 'error');
      return;
    }
    try {
      await marketplaceService.createPortfolioItem(vendorId, {
        title: portForm.title,
        description: portForm.description,
        event_category: portForm.event_category,
        event_location: portForm.event_location,
        media_assets: [{ media_type: 'image', url: portForm.uploadedUrl }],
      });
      setPortForm({ title: '', description: '', event_category: 'Wedding', event_location: 'Vijay Nagar, Indore', uploadedUrl: '' });
      onToast('Portfolio case study added!', 'success');
      await onRefresh();
    } catch (err: any) {
      onToast(err.message || 'Failed to add portfolio item', 'error');
    }
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handleCreateService} className="bg-surface border border-border rounded-2xl p-5 space-y-3">
          <h3 className="font-serif text-lg font-semibold">Add Service Offering</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              value={svcForm.category_id || categories[0]?._id || ''}
              onChange={(e) => setSvcForm((s) => ({ ...s, category_id: e.target.value }))}
              className="px-3 py-2 rounded-xl border border-border bg-canvas text-sm"
            >
              {categories.map((c) => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
            <select
              value={svcForm.pricing_model}
              onChange={(e) => setSvcForm((s) => ({ ...s, pricing_model: e.target.value }))}
              className="px-3 py-2 rounded-xl border border-border bg-canvas text-sm"
            >
              {Object.entries(PRICING_MODEL_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>
          <input
            required
            placeholder="Service Title (e.g. Candid Wedding Photography)"
            value={svcForm.title}
            onChange={(e) => setSvcForm((s) => ({ ...s, title: e.target.value }))}
            className="w-full px-3 py-2 rounded-xl border border-border bg-canvas text-sm"
          />
          <textarea
            required
            rows={2}
            placeholder="Service scope & description"
            value={svcForm.description}
            onChange={(e) => setSvcForm((s) => ({ ...s, description: e.target.value }))}
            className="w-full px-3 py-2 rounded-xl border border-border bg-canvas text-sm"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="number"
              required
              placeholder="Base Price (INR)"
              value={svcForm.base_price_rupees}
              onChange={(e) => setSvcForm((s) => ({ ...s, base_price_rupees: e.target.value }))}
              className="px-3 py-2 rounded-xl border border-border bg-canvas text-sm"
            />
            <input
              placeholder="Tax/Travel disclosure"
              value={svcForm.pricing_disclosures}
              onChange={(e) => setSvcForm((s) => ({ ...s, pricing_disclosures: e.target.value }))}
              className="px-3 py-2 rounded-xl border border-border bg-canvas text-sm"
            />
          </div>
          <button type="submit" className="px-4 py-2 rounded-xl bg-brand text-white text-sm font-semibold">
            Save Service
          </button>
        </form>

        <form onSubmit={handleCreatePortfolio} className="bg-surface border border-border rounded-2xl p-5 space-y-3">
          <h3 className="font-serif text-lg font-semibold">Upload Vendor-Supplied Portfolio</h3>
          <p className="text-xs text-muted">Upload authentic work from events you produced. Stock or AI-generated imagery is prohibited.</p>
          <input type="file" accept="image/png,image/jpeg,image/webp,video/mp4" onChange={handlePortfolioFile} className="text-xs" />
          {uploading && <p className="text-xs text-brand">Uploading media...</p>}
          {portForm.uploadedUrl && (
            <img src={resolveMediaUrl(portForm.uploadedUrl)} alt="Uploaded preview" className="h-24 rounded-xl object-cover border border-border" />
          )}
          <input
            required
            placeholder="Showcase Title"
            value={portForm.title}
            onChange={(e) => setPortForm((p) => ({ ...p, title: e.target.value }))}
            className="w-full px-3 py-2 rounded-xl border border-border bg-canvas text-sm"
          />
          <textarea
            required
            rows={2}
            placeholder="Client brief, setup highlights..."
            value={portForm.description}
            onChange={(e) => setPortForm((p) => ({ ...p, description: e.target.value }))}
            className="w-full px-3 py-2 rounded-xl border border-border bg-canvas text-sm"
          />
          <button type="submit" className="px-4 py-2 rounded-xl bg-marigold text-white text-sm font-semibold">
            Publish Portfolio Work
          </button>
        </form>
      </div>

      <div className="space-y-4">
        <h3 className="font-serif text-lg font-semibold">Published Services &amp; Packages ({services.length})</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {services.map((svc) => (
            <div key={svc._id} className="bg-surface border border-border rounded-2xl p-5 space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-semibold text-ink">{svc.title}</h4>
                  <p className="text-xs text-muted">{PRICING_MODEL_LABELS[svc.pricing_model]} · {formatINR(svc.base_price_paise)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setPkgTargetId(svc._id)}
                  className="text-xs font-semibold text-brand underline"
                >
                  + Add Package
                </button>
              </div>
              <p className="text-sm text-muted">{svc.description}</p>
              {svc.packages?.length > 0 && (
                <div className="pt-2 border-t border-border space-y-1.5">
                  {svc.packages.map((p: any) => (
                    <div key={p._id} className="text-xs flex justify-between bg-canvas px-3 py-2 rounded-lg">
                      <span className="font-medium">{p.package_name} ({p.duration})</span>
                      <span className="font-semibold">{formatINR(p.price_paise)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {pkgTargetId && (
          <form onSubmit={handleCreatePackage} className="bg-indigo-50/70 border border-brand/30 rounded-2xl p-5 space-y-3">
            <div className="flex justify-between items-center">
              <h4 className="font-semibold text-brand">Add Package Tier</h4>
              <button type="button" onClick={() => setPkgTargetId('')} className="text-xs underline">Cancel</button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                required
                placeholder="Package Name"
                value={pkgForm.package_name}
                onChange={(e) => setPkgForm((f) => ({ ...f, package_name: e.target.value }))}
                className="px-3 py-2 rounded-xl border border-border bg-white text-sm"
              />
              <input
                type="number"
                required
                placeholder="Price INR"
                value={pkgForm.price_rupees}
                onChange={(e) => setPkgForm((f) => ({ ...f, price_rupees: e.target.value }))}
                className="px-3 py-2 rounded-xl border border-border bg-white text-sm"
              />
              <input
                placeholder="Duration"
                value={pkgForm.duration}
                onChange={(e) => setPkgForm((f) => ({ ...f, duration: e.target.value }))}
                className="px-3 py-2 rounded-xl border border-border bg-white text-sm"
              />
            </div>
            <input
              required
              placeholder="Description"
              value={pkgForm.description}
              onChange={(e) => setPkgForm((f) => ({ ...f, description: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl border border-border bg-white text-sm"
            />
            <button type="submit" className="px-4 py-2 rounded-xl bg-brand text-white text-sm font-semibold">
              Create Package Tier
            </button>
          </form>
        )}

        <h3 className="font-serif text-lg font-semibold pt-2">Portfolio Gallery ({portfolio.length})</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {portfolio.map((item) => (
            <div key={item._id} className="bg-surface border border-border rounded-2xl overflow-hidden">
              {item.media_assets?.[0]?.url && (
                <img src={resolveMediaUrl(item.media_assets[0].url)} alt={item.title} className="w-full h-40 object-cover" />
              )}
              <div className="p-4">
                <div className="flex justify-between items-center gap-2">
                  <h4 className="font-semibold text-sm line-clamp-1">{item.title}</h4>
                  <StatusBadge status={item.moderation_status} />
                </div>
                <p className="text-xs text-muted mt-1 line-clamp-2">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
