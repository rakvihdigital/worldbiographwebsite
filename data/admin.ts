// Invented records so the admin screens can be reviewed before login and the database exist.
export type Role = "Administrator" | "Editor" | "Reviewer";
export type WorkState = "None" | "Draft" | "In review" | "Scheduled";

export const work: Record<string, { state: WorkState; author: string; note?: string }> = {
  "wb-0001": { state: "In review", author: "Sample editor A" },
  "wb-0005": { state: "Draft", author: "Sample editor B" },
  "wb-0011": { state: "Scheduled", author: "Sample editor A", note: "30 Dec 2026, 09:00 IST" },
  "wb-0014": { state: "Draft", author: "Sample editor A" },
};

export const reviewItem = {
  personId: "wb-0001", name: "Josephine Baker", revision: 2, author: "Sample editor A", submitted: "28 Dec 2026, 10:40 IST",
  changes: [
    { field: "Summary", before: "The dancer who became famous in 1920s Paris and spoke at the March on Washington.", after: "The St. Louis dancer who became the toast of 1920s Paris, carried intelligence for the French Resistance, and spoke at the March on Washington.", source: "National Women’s History Museum" },
    { field: "Honours, 2021", before: "", after: "Entered the Panthéon", source: "Wikipedia" },
    { field: "Alias", before: "", after: "Freda Josephine McDonald", source: "" },
  ],
};

export const requests = [
  { ref: "WB-7Q4K-2M", type: "Correction", profile: "M. Visvesvaraya", status: "New", age: "2 hours", assignee: "", email: "reader@example.com", message: "Some biographies give 1860 as the birth year. Could the page explain which record you follow?", evidence: "https://example.com/record" },
  { ref: "WB-9H1C-8T", type: "Representative", profile: "Tim Berners-Lee", status: "Assigned", age: "1 day", assignee: "Sample reviewer", email: "office@example.com", message: "We would like to supply a newer portrait with permission for editorial use.", evidence: "" },
  { ref: "WB-3D6P-5R", type: "Copyright", profile: "Jamsetji Tata", status: "Resolved", age: "6 days", assignee: "Sample reviewer", email: "archive@example.com", message: "Please confirm the licence of the portrait on this page.", evidence: "https://example.com/licence" },
];

export const staff: { name: string; email: string; role: Role; active: boolean }[] = [
  { name: "Sample administrator", email: "admin@example.com", role: "Administrator", active: true },
  { name: "Sample editor A", email: "editor-a@example.com", role: "Editor", active: true },
  { name: "Sample editor B", email: "editor-b@example.com", role: "Editor", active: true },
  { name: "Sample reviewer", email: "reviewer@example.com", role: "Reviewer", active: true },
];

export const audit = [
  ["28 Dec 2026, 10:40", "Sample editor A", "Submitted for review", "Josephine Baker, revision 2"],
  ["28 Dec 2026, 09:15", "Sample reviewer", "Scheduled", "Amelia Earhart, revision 2"],
  ["27 Dec 2026, 17:02", "Sample administrator", "Changed role to Reviewer", "Sample reviewer"],
];
