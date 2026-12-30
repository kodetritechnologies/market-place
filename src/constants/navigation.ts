export const APP_CONSTANTS = {
  APP_NAME: 'Aayojan',
  TAGLINE: 'Indore Launch Marketplace & Pan-India Event Ecosystem',
  LAUNCH_CITY: 'Indore',
  DEMO_PASSWORD: 'Aayojan@2026',
  ADMIN_APP_URL: process.env.NEXT_PUBLIC_ADMIN_URL || '/admin',
};

export const DEMO_ACCOUNTS = [
  { label: 'Customer (Aarav Sharma)', email: 'customer@aayojan.kodetri.com', role: 'Customer Individual' },
  { label: 'Corporate Organizer (TechVista)', email: 'corporate@aayojan.kodetri.com', role: 'Customer Business' },
  { label: 'Malwa Lens Studio (Photo)', email: 'malwalens@aayojan.kodetri.com', role: 'Verified Vendor' },
  { label: 'Narmada Decor & Florals', email: 'narmadadecor@aayojan.kodetri.com', role: 'Verified Vendor' },
  { label: 'Indori Zayka Caterers', email: 'indorizayka@aayojan.kodetri.com', role: 'Verified Vendor' },
  { label: 'Kalyani Tents (Pending Review)', email: 'kalyanitents@aayojan.kodetri.com', role: 'Pending Vendor' },
  { label: 'Vendor Staff (Photographer Crew)', email: 'staff@aayojan.kodetri.com', role: 'Vendor Staff' },
];

export const PRICING_MODEL_LABELS: Record<string, string> = {
  fixed_price: 'Fixed Price',
  starting_price: 'Starting From',
  per_hour: 'Per Hour',
  per_day: 'Per Day',
  per_person: 'Per Person',
  per_plate: 'Per Plate',
  per_event: 'Per Event',
  custom_quotation: 'Custom Quotation',
};
