import { adminApiRequest } from '@/lib/admin/api';
import { adminService } from './admin.service';

export const dashboardService = {
  getOverview: () => adminApiRequest<any>('/admin/dashboard'),
  getReports: () => adminApiRequest<any>('/admin/dashboard/reports'),

  async getFullTelemetry() {
    const [overview, reports, bookingsRes, vendorsRes, quotationsRes] = await Promise.all([
      adminApiRequest<any>('/admin/dashboard').catch(() => null),
      adminApiRequest<any>('/admin/dashboard/reports').catch(() => null),
      adminService.listBookings().catch(() => ({ items: [] })),
      adminService.listVendors().catch(() => ({ items: [] })),
      adminService.listQuotations().catch(() => ({ items: [] })),
    ]);

    return {
      overview,
      reports,
      bookings: bookingsRes?.items ?? [],
      vendors: vendorsRes?.items ?? [],
      quotations: quotationsRes?.items ?? [],
    };
  },
};
