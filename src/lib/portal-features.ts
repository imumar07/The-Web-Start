// Parts of the client portal that are switched off for now. Set one to true to show it again.
// This only hides them: the pages and data are still there.
export const PORTAL_FEATURES: { invoices: boolean; requests: boolean; progress: boolean } = {
  invoices: false, // Invoices tab, payment alert, invoice cards and list on the Overview
  requests: false, // Requests tab and the "Request a service" button
  progress: false, // Project progress bars
};
