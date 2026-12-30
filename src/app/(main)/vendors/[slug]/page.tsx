'use client';

import React, { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  BadgeCheck,
  CalendarCheck,
  Check,
  Heart,
  MapPin,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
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

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-6 animate-pulse">
        <div className="h-72 rounded-3xl bg-sand" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 h-96 rounded-2xl bg-sand" />
          <div className="lg:col-span-4 h-96 rounded-2xl bg-sand" />
        </div>
      </div>
    );
  }

  if (!data?.vendor) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl font-bold text-ink">Vendor Unavailable</h1>
        <p className="text-sm text-muted">This profile does not exist or has not completed marketplace verification.</p>
        <Link href="/vendors" className="btn-primary">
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10">
      <Link
        href="/vendors"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-brand transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Directory
      </Link>

      {toast && <ToastBanner message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      {/* Cover Showcase Banner + Header Card */}
      <section className="bg-surface border border-border rounded-3xl overflow-hidden shadow-soft">
        {heroBannerUrl && (
          <div className="relative h-60 sm:h-80 w-full bg-sand overflow-hidden">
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
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/15 to-transparent" />
            <div className="absolute top-4 left-4 flex flex-wrap gap-2">
              {vendor.verification_status === 'approved' && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/95 backdrop-blur-sm text-verified shadow-soft">
                  <BadgeCheck className="w-3.5 h-3.5" />
                  KYC Verified
                </span>
              )}
              {vendor.is_featured && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50/95 backdrop-blur-sm text-amber-950 border border-amber-300/70 shadow-soft">
                  <Sparkles className="w-3 h-3 text-marigold" />
                  Featured Studio
                </span>
              )}
            </div>
          </div>
        )}

        <div className="p-6 sm:p-8 flex flex-col lg:flex-row justify-between gap-6">
          <div className="flex flex-col sm:flex-row gap-5">
            <StudioMonogram name={vendor.display_name} size="lg" />
            <div className="space-y-2.5 min-w-0">
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink leading-tight">
                {vendor.display_name}
              </h1>

              <div className="text-sm text-muted flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="inline-flex items-center gap-1 font-medium text-ink">
                  <MapPin className="w-4 h-4 text-marigold" />
                  {vendor.primary_city_name}
                </span>
                <span aria-hidden="true" className="text-border">•</span>
                <span>{vendor.experience_years}+ yrs experience</span>
                <span aria-hidden="true" className="text-border">•</span>
                <span className="inline-flex items-center gap-1 font-semibold text-ink tabular-nums">
                  <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                  {vendor.average_rating > 0 ? vendor.average_rating.toFixed(1) : 'New'}
                  <span className="text-muted font-normal">({vendor.rating_count} reviews)</span>
                </span>
              </div>

              <p className="text-sm text-muted max-w-3xl leading-relaxed">{vendor.description}</p>

              <div className="flex flex-wrap gap-2 pt-1">
                {categories.map((c: any) => (
                  <span
                    key={c._id}
                    className="px-3 py-1 rounded-full bg-canvas border border-border text-xs font-medium text-ink"
                  >
                    {c.name}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="flex sm:flex-row lg:flex-col items-start lg:items-end justify-between gap-4 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-border/70">
            <div className="text-left lg:text-right">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Starting From</span>
              <p className="text-3xl font-serif font-bold text-brand tabular-nums">
                {formatINR(vendor.starting_price_paise)}
              </p>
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
                className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                  saved
                    ? 'border-rose-300 bg-rose-50 text-rose-700'
                    : 'border-border bg-canvas text-ink hover:bg-sand/60'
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
                className="btn-secondary text-xs py-2.5"
              >
                <MessageSquare className="w-4 h-4 text-brand" />
                Message Studio
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content + Sticky Booking Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-12">
          {/* Services & Packages */}
          <section className="space-y-5">
            <div>
              <span className="eyebrow">Offerings</span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink mt-1">
                Services &amp; Transparent Packages
              </h2>
            </div>

            <div className="space-y-4">
              {services.map((svc: any) => (
                <div key={svc._id} className="bg-surface border border-border rounded-2xl p-6 space-y-4 shadow-soft">
                  <div className="flex flex-col sm:flex-row sm:justify-between items-start gap-2 sm:gap-4">
                    <div>
                      <h3 className="font-serif text-xl font-bold text-ink">{svc.title}</h3>
                      <p className="text-xs text-muted mt-1">
                        {PRICING_MODEL_LABELS[svc.pricing_model]} · Tax Disclosure:{' '}
                        {(svc.tax_rate_bps / 100).toFixed(0)}% GST
                      </p>
                    </div>
                    <span className="text-xl font-serif font-bold text-brand shrink-0 tabular-nums">
                      {formatINR(svc.base_price_paise)}
                    </span>
                  </div>

                  <p className="text-sm text-muted leading-relaxed">{svc.description}</p>

                  {svc.pricing_disclosures && (
                    <p className="text-xs text-marigold-dark bg-marigold-soft border border-amber-200/70 px-3.5 py-2 rounded-xl">
                      {svc.pricing_disclosures}
                    </p>
                  )}

                  {svc.packages?.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                      {svc.packages.map((pkg: any) => (
                        <div
                          key={pkg._id}
                          className="bg-canvas/75 border border-border rounded-xl p-4 space-y-2.5 hover:border-brand/30 transition-colors"
                        >
                          <div className="flex justify-between items-start gap-2">
                            <h4 className="font-semibold text-sm text-ink">{pkg.package_name}</h4>
                            <span className="font-bold text-sm text-brand tabular-nums shrink-0">
                              {formatINR(pkg.price_paise)}
                            </span>
                          </div>
                          <p className="text-xs text-muted">
                            {pkg.duration} · {pkg.professionals_count} crew professionals
                          </p>
                          <p className="text-xs text-ink/90 leading-relaxed">{pkg.description}</p>
                          {pkg.inclusions?.length > 0 && (
                            <ul className="text-[11px] text-muted space-y-1 pt-1 border-t border-border/60">
                              {pkg.inclusions.slice(0, 3).map((inc: string) => (
                                <li key={inc} className="flex items-start gap-1.5">
                                  <Check className="w-3.5 h-3.5 text-verified shrink-0 mt-0.5" />
                                  <span>{inc}</span>
                                </li>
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
          <section className="space-y-5">
            <div>
              <span className="eyebrow">Past Work</span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink mt-1">
                Vendor-Supplied Portfolio ({portfolio.length})
              </h2>
            </div>

            {portfolio.length === 0 ? (
              <div className="bg-surface border border-border rounded-2xl p-8 text-sm text-muted text-center">
                No portfolio case studies uploaded yet. Message this studio directly for sample work.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {portfolio.map((item: any) => (
                  <div
                    key={item._id}
                    className="group bg-surface border border-border rounded-2xl overflow-hidden shadow-soft hover:shadow-lift transition-all duration-300"
                  >
                    {item.media_assets?.[0]?.url && (
                      <div className="aspect-[16/10] bg-sand overflow-hidden">
                        <img
                          src={resolveMediaUrl(item.media_assets[0].url)}
                          alt={item.title}
                          loading="lazy"
                          onError={(e) => {
                            if (mirrorFallbackUrl && e.currentTarget.src !== window.location.origin + mirrorFallbackUrl) {
                              e.currentTarget.src = mirrorFallbackUrl;
                            }
                          }}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                    )}
                    <div className="p-5 space-y-1.5">
                      <h4 className="font-serif font-bold text-base text-ink">{item.title}</h4>
                      <p className="text-xs text-marigold-dark font-medium">
                        {item.event_category} · {item.event_location || vendor.primary_city_name}
                      </p>
                      <p className="text-xs text-muted leading-relaxed pt-1">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Service Areas & Blocked Dates */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="bg-surface border border-border rounded-2xl p-6 space-y-3 shadow-soft">
              <h3 className="font-serif text-lg font-bold text-ink">Coverage &amp; Travel</h3>
              <div className="divide-y divide-border/60">
                {service_areas.map((a: any) => (
                  <div key={a._id} className="text-xs flex justify-between py-2.5">
                    <span className="text-muted">
                      {a.locality}, {a.city_name} ({a.service_radius_km} km)
                    </span>
                    <span className="font-semibold text-ink tabular-nums">
                      {a.travel_charges_paise === 0 ? 'Free Travel' : formatINR(a.travel_charges_paise)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-surface border border-border rounded-2xl p-6 space-y-3 shadow-soft">
              <h3 className="font-serif text-lg font-bold text-ink">Unavailable / Booked Dates</h3>
              {blocked_dates?.length ? (
                <div className="flex flex-wrap gap-2">
                  {blocked_dates.map((d: any, idx: number) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-800 border border-rose-200 text-xs font-mono"
                    >
                      {d.slot_date}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-verified bg-verified-soft border border-emerald-200/70 px-3.5 py-2.5 rounded-xl font-medium">
                  Open availability for upcoming season dates.
                </p>
              )}
            </div>
          </section>

          {/* Verified Reviews */}
          <section className="space-y-5">
            <div>
              <span className="eyebrow">Verified Feedback</span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink mt-1">
                Verified Booking Reviews ({reviews.length})
              </h2>
            </div>

            <div className="space-y-3.5">
              {reviews.map((rev: any) => (
                <div key={rev._id} className="bg-surface border border-border rounded-2xl p-5 sm:p-6 space-y-2.5 shadow-soft">
                  <div className="flex justify-between items-center">
                    <span className="inline-flex items-center gap-1 font-semibold text-sm text-ink tabular-nums">
                      <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                      {rev.rating}.0 / 5
                    </span>
                    <span className="text-xs text-muted">{formatDateIN(rev.created_at)}</span>
                  </div>
                  <p className="text-sm text-ink/90 leading-relaxed">{rev.comment}</p>
                  {rev.vendor_response && (
                    <div className="bg-canvas rounded-xl p-3.5 text-xs text-muted border-l-2 border-marigold">
                      <strong className="text-ink">Studio reply:</strong> {rev.vendor_response}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Sticky Direct Booking Sidebar */}
        <aside className="lg:col-span-4 bg-surface border border-border rounded-3xl p-6 space-y-5 lg:sticky lg:top-24 shadow-lift">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-brand">
              <CalendarCheck className="w-5 h-5 text-marigold" />
              <h3 className="font-serif text-xl font-bold">Request Direct Booking</h3>
            </div>
            <p className="text-xs text-muted leading-relaxed">
              Places an atomic slot hold on your selected date with price &amp; GST snapshot protection.
            </p>
          </div>

          <form onSubmit={handleBook} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-ink mb-1.5">Select Service</label>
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
                className="input-field"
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
                <label className="block text-xs font-semibold text-ink mb-1.5">Package Tier</label>
                <select
                  value={bookingForm.package_id}
                  onChange={(e) => setBookingForm((b) => ({ ...b, package_id: e.target.value }))}
                  className="input-field"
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
                <label className="block text-xs font-semibold text-ink mb-1.5">Link to Customer Event</label>
                <select
                  required
                  value={bookingForm.event_id}
                  onChange={(e) => setBookingForm((b) => ({ ...b, event_id: e.target.value }))}
                  className="input-field"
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
                <label className="block text-xs font-semibold text-ink mb-1.5">Event Date</label>
                <input
                  type="date"
                  required
                  value={bookingForm.event_date}
                  onChange={(e) => setBookingForm((b) => ({ ...b, event_date: e.target.value }))}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink mb-1.5">Guest Count</label>
                <input
                  type="number"
                  required
                  value={bookingForm.guest_count}
                  onChange={(e) => setBookingForm((b) => ({ ...b, guest_count: e.target.value }))}
                  className="input-field"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink mb-1.5">Venue Address</label>
              <input
                required
                value={bookingForm.venue}
                onChange={(e) => setBookingForm((b) => ({ ...b, venue: e.target.value }))}
                className="input-field"
              />
            </div>

            <button type="submit" disabled={bookingSubmitting} className="btn-primary w-full py-3 mt-1">
              {user ? (bookingSubmitting ? 'Locking Slot...' : 'Lock Date & Book Studio') : 'Sign In to Book'}
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-muted pt-1">
              <ShieldCheck className="w-3.5 h-3.5 text-verified" />
              No double-booking · Contract-locked pricing
            </div>
          </form>
        </aside>
      </div>

      {similar_vendors?.length > 0 && (
        <section className="space-y-6 pt-8 border-t border-border">
          <div>
            <span className="eyebrow">Explore More</span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink mt-1">
              Similar Verified Vendors in {vendor.primary_city_name}
            </h2>
          </div>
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
