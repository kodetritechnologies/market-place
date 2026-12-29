'use client';

import React, { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BadgeCheck, CalendarCheck, Heart, MapPin, MessageSquare, Sparkles, Star } from 'lucide-react';
import { marketplaceService } from '@/services/marketplace.service';
import { userService } from '@/services/user.service';
import { useAuth } from '@/hooks/useAuth';
import { formatDateIN, formatINR, resolveMediaUrl, resolveStudioFallbackUrl } from '@/lib/format';
import { PRICING_MODEL_LABELS } from '@/constants/navigation';
import { StudioMonogram, ToastBanner } from '@/components/ui/UiPrimitives';
import { VendorCard } from '@/components/common/VendorCard';

export default function VendorDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { user } = useAuth();
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [events, setEvents] = useState<any[]>([]);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ msg: string; type: 'info' | 'success' | 'error' } | null>(null);

  const [bookingForm, setBookingForm] = useState({
    event_id: '',
    service_id: '',
    package_id: '',
    event_date: '2027-03-20',
    guest_count: '200',
    venue: 'Sayaji Hotel, Vijay Nagar, Indore',
    event_details: '',
  });
  const [bookingSubmitting, setBookingSubmitting] = useState(false);

  useEffect(() => {
    marketplaceService
      .getVendorDetail(slug)
      .then((res) => {
        setData(res);
        if (res.services?.[0]) {
          setBookingForm((b) => ({
            ...b,
            service_id: res.services[0]._id,
            package_id: res.services[0].packages?.[0]?._id ?? '',
          }));
        }
      })
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    if (!user) return;
    Promise.all([marketplaceService.listEvents(), userService.getFavorites()])
      .then(([evRes, favRes]) => {
        const list = evRes.items ?? [];
        setEvents(list);
        if (list[0]) setBookingForm((b) => ({ ...b, event_id: list[0]._id, venue: list[0].venue || b.venue }));
        if (data?.vendor && favRes.items?.some((v: any) => v._id === data.vendor._id)) setSaved(true);
      })
      .catch(() => null);
  }, [user, data?.vendor]);

  async function handleBook(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      router.push('/login');
      return;
    }
    if (!bookingForm.event_id) {
      setToast({ msg: 'Create an event in Customer Dashboard first before booking a vendor', type: 'error' });
      return;
    }
    setBookingSubmitting(true);
    setToast(null);
    try {
      const booking: any = await marketplaceService.createBooking({
        event_id: bookingForm.event_id,
        vendor_id: data.vendor._id,
        service_id: bookingForm.service_id,
        package_id: bookingForm.package_id || null,
        event_date: bookingForm.event_date,
        guest_count: Number(bookingForm.guest_count || 100),
        venue: bookingForm.venue,
        event_details: bookingForm.event_details,
      });
      setToast({
        msg: `Booking ${booking.booking_number} submitted with atomic slot hold! Complete advance payment in Dashboard.`,
        type: 'success',
      });
    } catch (err: any) {
      setToast({ msg: err.message || 'Could not place booking', type: 'error' });
    } finally {
      setBookingSubmitting(false);
    }
  }

  if (loading) return <div className="max-w-7xl mx-auto px-4 py-16 text-sm text-muted">Loading vendor profile...</div>;
  if (!data?.vendor) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl font-bold">Vendor Unavailable</h1>
        <p className="text-sm text-muted">This profile does not exist or has not completed marketplace verification.</p>
        <Link href="/vendors" className="inline-block px-5 py-2.5 rounded-xl bg-brand text-white text-sm font-semibold">
          Back to Vendors
        </Link>
      </div>
    );
  }

  const { vendor, categories, services, portfolio, service_areas, reviews, blocked_dates, similar_vendors } = data;
  const selectedService = services.find((s: any) => s._id === bookingForm.service_id) ?? services[0];
  const heroBannerUrl =
    resolveMediaUrl(vendor.cover_image || portfolio?.[0]?.media_assets?.[0]?.url) ||
    resolveStudioFallbackUrl(vendor.slug);
  const mirrorFallbackUrl = resolveStudioFallbackUrl(vendor.slug);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      {toast && <ToastBanner message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      {/* Cover Showcase Banner + Header Card */}
      <section className="bg-surface border border-border rounded-3xl overflow-hidden shadow-xs">
        {heroBannerUrl && (
          <div className="relative h-56 sm:h-72 w-full bg-sand">
            <img
              src={heroBannerUrl}
              alt={`${vendor.display_name} showcase`}
              onError={(e) => {
                if (mirrorFallbackUrl && e.currentTarget.src !== window.location.origin + mirrorFallbackUrl) {
                  e.currentTarget.src = mirrorFallbackUrl;
                }
              }}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />
          </div>
        )}
        <div className="p-5 sm:p-8 flex flex-col lg:flex-row justify-between gap-6">
        <div className="flex flex-col sm:flex-row gap-4 sm:gap-5">
          <StudioMonogram name={vendor.display_name} size="lg" />
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink">{vendor.display_name}</h1>
              {vendor.verification_status === 'approved' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                  <BadgeCheck className="w-3.5 h-3.5" />
                  KYC Verified
                </span>
              )}
              {vendor.is_featured && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-900">
                  <Sparkles className="w-3 h-3" />
                  Sponsored Featured
                </span>
              )}
            </div>

            <p className="text-sm text-muted flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-4 h-4 text-marigold" />
                {vendor.primary_city_name}
              </span>
              <span>&bull;</span>
              <span>{vendor.experience_years}+ yrs experience</span>
              <span>&bull;</span>
              <span className="inline-flex items-center gap-1 font-semibold text-ink">
                <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                {vendor.average_rating > 0 ? vendor.average_rating.toFixed(1) : 'New'} ({vendor.rating_count} reviews)
              </span>
            </p>

            <p className="text-sm text-ink/90 max-w-3xl">{vendor.description}</p>

              <div className="flex flex-wrap gap-2 pt-1">
                {categories.map((c: any) => (
                  <span key={c._id} className="px-2.5 py-1 rounded-full bg-canvas border border-border text-xs font-medium">
                    {c.name}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="flex sm:flex-row lg:flex-col items-start lg:items-end justify-between gap-3 shrink-0">
            <div className="text-left lg:text-right">
              <span className="text-xs uppercase text-muted">Starting From</span>
              <p className="text-2xl font-serif font-bold text-brand">{formatINR(vendor.starting_price_paise)}</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={async () => {
                  if (!user) return router.push('/login');
                  const res = await userService.toggleFavorite(vendor._id);
                  setSaved(res.saved);
                  setToast({ msg: res.saved ? 'Saved to favorites' : 'Removed from favorites', type: 'info' });
                }}
                className={`px-3.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 ${
                  saved ? 'border-rose-300 bg-rose-50 text-rose-700' : 'border-border bg-canvas text-ink'
                }`}
              >
                <Heart className={`w-4 h-4 ${saved ? 'fill-rose-600 text-rose-600' : ''}`} />
                {saved ? 'Saved' : 'Save'}
              </button>

              <button
                type="button"
                onClick={async () => {
                  if (!user) return router.push('/login');
                  await userService.createConversation({
                    vendor_id: vendor._id,
                    initial_message: `Hello ${vendor.display_name}, inquiring about availability for our upcoming event.`,
                  });
                  router.push('/dashboard?tab=messages');
                }}
                className="px-4 py-2 rounded-xl bg-brand text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <MessageSquare className="w-4 h-4" />
                Message Studio
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-10">
          {/* Services & Packages */}
          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-bold text-ink">Services &amp; Transparent Packages</h2>
            <div className="space-y-4">
              {services.map((svc: any) => (
                <div key={svc._id} className="bg-surface border border-border rounded-2xl p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:justify-between items-start gap-2 sm:gap-4">
                    <div>
                      <h3 className="font-semibold text-lg text-ink">{svc.title}</h3>
                      <p className="text-xs text-muted mt-0.5">
                        {PRICING_MODEL_LABELS[svc.pricing_model]} · Tax Disclosure: {(svc.tax_rate_bps / 100).toFixed(0)}% GST
                      </p>
                    </div>
                    <span className="text-lg font-serif font-bold text-brand shrink-0">{formatINR(svc.base_price_paise)}</span>
                  </div>
                  <p className="text-sm text-muted">{svc.description}</p>
                  {svc.pricing_disclosures && <p className="text-xs text-amber-800 bg-amber-50 px-3 py-1.5 rounded-lg">{svc.pricing_disclosures}</p>}

                  {svc.packages?.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                      {svc.packages.map((pkg: any) => (
                        <div key={pkg._id} className="bg-canvas border border-border rounded-xl p-4 space-y-2">
                          <div className="flex justify-between items-start gap-2">
                            <h4 className="font-semibold text-sm text-ink">{pkg.package_name}</h4>
                            <span className="font-bold text-sm text-brand">{formatINR(pkg.price_paise)}</span>
                          </div>
                          <p className="text-xs text-muted">{pkg.duration} · {pkg.professionals_count} crew professionals</p>
                          <p className="text-xs text-ink/90">{pkg.description}</p>
                          {pkg.inclusions?.length > 0 && (
                            <ul className="text-[11px] text-muted space-y-0.5 pt-1">
                              {pkg.inclusions.slice(0, 3).map((inc: string) => (
                                <li key={inc}>&bull; {inc}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Portfolio */}
          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-bold text-ink">Vendor-Supplied Portfolio ({portfolio.length})</h2>
            {portfolio.length === 0 ? (
              <div className="bg-surface border border-border rounded-2xl p-6 text-sm text-muted">
                No portfolio case studies uploaded yet. Contact this studio directly for sample work.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {portfolio.map((item: any) => (
                  <div key={item._id} className="bg-surface border border-border rounded-2xl overflow-hidden">
                    {item.media_assets?.[0]?.url && (
                      <img
                        src={resolveMediaUrl(item.media_assets[0].url)}
                        alt={item.title}
                        onError={(e) => {
                          if (mirrorFallbackUrl && e.currentTarget.src !== window.location.origin + mirrorFallbackUrl) {
                            e.currentTarget.src = mirrorFallbackUrl;
                          }
                        }}
                        className="w-full h-52 object-cover"
                      />
                    )}
                    <div className="p-4 space-y-1">
                      <h4 className="font-semibold text-sm">{item.title}</h4>
                      <p className="text-xs text-muted">{item.event_category} · {item.event_location || vendor.primary_city_name}</p>
                      <p className="text-xs text-ink/80 mt-1">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Service Areas & Blocked Calendar Dates */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-surface border border-border rounded-2xl p-5 space-y-3">
              <h3 className="font-serif text-lg font-semibold">Coverage &amp; Travel</h3>
              {service_areas.map((a: any) => (
                <div key={a._id} className="text-xs flex justify-between border-b border-border/50 pb-2">
                  <span>{a.locality}, {a.city_name} ({a.service_radius_km} km)</span>
                  <span className="font-semibold">{a.travel_charges_paise === 0 ? 'Free Travel' : formatINR(a.travel_charges_paise)}</span>
                </div>
              ))}
            </div>

            <div className="bg-surface border border-border rounded-2xl p-5 space-y-3">
              <h3 className="font-serif text-lg font-semibold">Unavailable / Booked Dates</h3>
              {blocked_dates?.length ? (
                <div className="flex flex-wrap gap-2">
                  {blocked_dates.map((d: any, idx: number) => (
                    <span key={idx} className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-800 border border-rose-200 text-xs font-mono">
                      {d.slot_date}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-emerald-700">Open availability for upcoming season dates.</p>
              )}
            </div>
          </section>

          {/* Verified Reviews */}
          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-bold text-ink">Verified Booking Reviews ({reviews.length})</h2>
            <div className="space-y-3">
              {reviews.map((rev: any) => (
                <div key={rev._id} className="bg-surface border border-border rounded-2xl p-5 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="inline-flex items-center gap-1 font-semibold text-sm text-amber-800">
                      <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                      {rev.rating}.0 / 5
                    </span>
                    <span className="text-xs text-muted">{formatDateIN(rev.created_at)}</span>
                  </div>
                  <p className="text-sm text-ink">{rev.comment}</p>
                  {rev.vendor_response && (
                    <div className="bg-canvas rounded-xl p-3 text-xs text-muted border-l-2 border-brand">
                      <strong className="text-ink">Vendor reply:</strong> {rev.vendor_response}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Direct Booking Sidebar */}
        <aside className="lg:col-span-4 bg-surface border border-border rounded-3xl p-6 space-y-4 sticky top-20 shadow-xs">
          <div className="flex items-center gap-2 text-brand">
            <CalendarCheck className="w-5 h-5" />
            <h3 className="font-serif text-xl font-bold">Request Direct Booking</h3>
          </div>
          <p className="text-xs text-muted">
            Places an atomic slot hold on your selected date with price &amp; GST snapshot protection.
          </p>

          <form onSubmit={handleBook} className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-muted mb-1">Select Service</label>
              <select
                required
                value={bookingForm.service_id}
                onChange={(e) => {
                  const s = services.find((x: any) => x._id === e.target.value);
                  setBookingForm((b) => ({
                    ...b,
                    service_id: e.target.value,
                    package_id: s?.packages?.[0]?._id ?? '',
                  }));
                }}
                className="w-full px-3 py-2 rounded-xl border border-border bg-canvas text-sm"
              >
                {services.map((s: any) => (
                  <option key={s._id} value={s._id}>
                    {s.title} ({formatINR(s.base_price_paise)})
                  </option>
                ))}
              </select>
            </div>

            {selectedService?.packages?.length > 0 && (
              <div>
                <label className="block text-xs font-medium text-muted mb-1">Package Tier</label>
                <select
                  value={bookingForm.package_id}
                  onChange={(e) => setBookingForm((b) => ({ ...b, package_id: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-canvas text-sm"
                >
                  <option value="">Base Service Only</option>
                  {selectedService.packages.map((p: any) => (
                    <option key={p._id} value={p._id}>
                      {p.package_name} ({formatINR(p.price_paise)})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {user && (
              <div>
                <label className="block text-xs font-medium text-muted mb-1">Link to Customer Event</label>
                <select
                  required
                  value={bookingForm.event_id}
                  onChange={(e) => setBookingForm((b) => ({ ...b, event_id: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-canvas text-sm"
                >
                  <option value="">Choose your event...</option>
                  {events.map((ev) => (
                    <option key={ev._id} value={ev._id}>
                      {ev.event_name} ({formatDateIN(ev.event_date)})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-muted mb-1">Event Date</label>
                <input
                  type="date"
                  required
                  value={bookingForm.event_date}
                  onChange={(e) => setBookingForm((b) => ({ ...b, event_date: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-canvas text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted mb-1">Guest Count</label>
                <input
                  type="number"
                  required
                  value={bookingForm.guest_count}
                  onChange={(e) => setBookingForm((b) => ({ ...b, guest_count: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-canvas text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-muted mb-1">Venue Address</label>
              <input
                required
                value={bookingForm.venue}
                onChange={(e) => setBookingForm((b) => ({ ...b, venue: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-border bg-canvas text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={bookingSubmitting}
              className="w-full py-3 rounded-xl bg-brand text-white text-sm font-semibold hover:bg-brand-light disabled:opacity-60"
            >
              {user ? (bookingSubmitting ? 'Locking Slot...' : 'Lock Date & Book Studio') : 'Sign In to Book'}
            </button>
          </form>
        </aside>
      </div>

      {similar_vendors?.length > 0 && (
        <section className="space-y-4 pt-4 border-t border-border">
          <h2 className="font-serif text-2xl font-bold text-ink">Similar Verified Vendors in {vendor.primary_city_name}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {similar_vendors.map((sv: any) => (
              <VendorCard key={sv._id} vendor={sv} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
