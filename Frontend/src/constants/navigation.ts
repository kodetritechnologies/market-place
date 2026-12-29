export const APP_CONSTANTS = {
  APP_NAME: 'Sarthak Events',
  TAGLINE: 'Indore Launch Marketplace & Pan-India Event Ecosystem',
  LAUNCH_CITY: 'Indore',
  DEMO_PASSWORD: 'Sarthak@2026',
  ADMIN_APP_URL: process.env.NEXT_PUBLIC_ADMIN_URL || '/admin',
};

export const DEMO_ACCOUNTS = [
  { label: 'Customer (Aarav Sharma)', email: 'customer@sarthakevents.in', role: 'Customer Individual' },
  { label: 'Corporate Organizer (TechVista)', email: 'corporate@sarthakevents.in', role: 'Customer Business' },
  { label: 'Malwa Lens Studio (Photo)', email: 'malwalens@sarthakevents.in', role: 'Verified Vendor' },
  { label: 'Narmada Decor & Florals', email: 'narmadadecor@sarthakevents.in', role: 'Verified Vendor' },
  { label: 'Indori Zayka Caterers', email: 'indorizayka@sarthakevents.in', role: 'Verified Vendor' },
  { label: 'Kalyani Tents (Pending Review)', email: 'kalyanitents@sarthakevents.in', role: 'Pending Vendor' },
  { label: 'Vendor Staff (Photographer Crew)', email: 'staff@sarthakevents.in', role: 'Vendor Staff' },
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
