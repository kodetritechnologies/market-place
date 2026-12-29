import { col } from '../../models/collections.js';

export async function getAdminDashboardStats() {
  const [
    totalUsers,
    totalVendors,
    approvedVendors,
    pendingVerifications,
    totalEvents,
    totalBookings,
    confirmedBookings,
    completedBookings,
    openDisputes,
    openTickets,
    paymentAgg,
    commissionAgg,
    payoutAgg,
    recentBookings,
    recentAuditLogs,
  ] = await Promise.all([
    col('users').countDocuments(),
    col('vendor_profiles').countDocuments(),
    col('vendor_profiles').countDocuments({ verification_status: 'approved' }),
    col('vendor_profiles').countDocuments({ verification_status: { $in: ['submitted', 'under_review', 'more_info_required'] } }),
    col('events').countDocuments(),
    col('bookings').countDocuments(),
    col('bookings').countDocuments({ booking_status: 'confirmed' }),
    col('bookings').countDocuments({ booking_status: 'completed' }),
    col('disputes').countDocuments({ status: { $in: ['open', 'investigating'] } }),
    col('support_tickets').countDocuments({ status: { $in: ['open', 'in_progress'] } }),
    col('payments').aggregate([
      { $match: { payment_status: 'verified' } },
      { $group: { _id: null, total_paise: { $sum: '$amount_paise' }, count: { $sum: 1 } } },
    ]).toArray(),
    col('commissions').aggregate([
      { $group: { _id: '$status', total_commission_paise: { $sum: '$commission_amount_paise' }, net_payable_paise: { $sum: '$net_payable_paise' } } },
    ]).toArray(),
    col('vendor_payouts').aggregate([
      { $group: { _id: '$payout_status', total_paise: { $sum: '$amount_paise' }, count: { $sum: 1 } } },
    ]).toArray(),
    col('bookings').find().sort({ created_at: -1 }).limit(8).toArray(),
    col('audit_logs').find().sort({ timestamp: -1 }).limit(10).toArray(),
  ]);

  const gmvPaise = paymentAgg[0]?.total_paise ?? 0;
  const totalCommissionPaise = commissionAgg.reduce((sum, row) => sum + (row.total_commission_paise ?? 0), 0);

  return {
    metrics: {
      total_users: totalUsers,
      total_vendors: totalVendors,
      approved_vendors: approvedVendors,
      pending_verifications: pendingVerifications,
      total_events: totalEvents,
      total_bookings: totalBookings,
      confirmed_bookings: confirmedBookings,
      completed_bookings: completedBookings,
      open_disputes: openDisputes,
      open_support_tickets: openTickets,
      gmv_verified_paise: gmvPaise,
      commission_accrued_paise: totalCommissionPaise,
      commission_breakdown: commissionAgg,
      payout_breakdown: payoutAgg,
    },
    recent_bookings: recentBookings,
    recent_audit_logs: recentAuditLogs,
  };
}

export async function getAdminReports() {
  const [cityBreakdown, categoryBreakdown, statusBreakdown] = await Promise.all([
    col('vendor_profiles').aggregate([
      { $match: { verification_status: 'approved' } },
      { $group: { _id: '$primary_city_name', vendors: { $sum: 1 }, avg_rating: { $avg: '$average_rating' } } },
      { $sort: { vendors: -1 } },
    ]).toArray(),
    col('vendor_services').aggregate([
      { $match: { status: 'active' } },
      { $group: { _id: '$category_id', services: { $sum: 1 }, avg_price_paise: { $avg: '$base_price_paise' } } },
      { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'cat' } },
      { $unwind: { path: '$cat', preserveNullAndEmptyArrays: true } },
      { $project: { category_name: '$cat.name', services: 1, avg_price_paise: 1 } },
    ]).toArray(),
    col('bookings').aggregate([
      { $group: { _id: '$booking_status', count: { $sum: 1 }, volume_paise: { $sum: '$price_snapshot.total_paise' } } },
    ]).toArray(),
  ]);

  return { city_breakdown: cityBreakdown, category_breakdown: categoryBreakdown, booking_status_breakdown: statusBreakdown };
}
