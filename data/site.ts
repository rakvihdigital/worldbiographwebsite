export const site = {
  name: "WorldBiograph",
  description: "Biographies, careers and achievements of people across professions and countries, with the sources behind every profile.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  indexable: process.env.SITE_INDEXABLE === "true",
};

export const nav = [
  { href: "/people", label: "People" },
  { href: "/professions", label: "Professions" },
  { href: "/countries", label: "Countries" },
  { href: "/stories", label: "Stories" },
];

/** Order and visibility of homepage sections. Admin-controlled once the database is connected. */
export type BlockType = "lifelines" | "professions" | "collections" | "recent" | "countries" | "stories";
export const homeBlocks: { type: BlockType; label: string; visible: boolean }[] = [
  { type: "lifelines", label: "Lives across time", visible: true },
  { type: "professions", label: "Browse by profession", visible: true },
  { type: "collections", label: "Collections", visible: true },
  { type: "recent", label: "Recently updated", visible: true },
  { type: "countries", label: "Browse by country", visible: true },
  { type: "stories", label: "Stories", visible: true },
];
/** Portraits on the opening stage, in order. Five or more keeps both wings filled. */
export const featuredSlugs = ["virat-kohli", "marie-curie", "charlie-chaplin", "nelson-mandela", "josephine-baker", "b-r-ambedkar", "frida-kahlo"];

/** Draft wording. The owner supplies final policy text before launch. */
export const pages: Record<string, { title: string; intro: string; sections: { heading: string; text: string }[] }> = {
  about: {
    title: "About WorldBiograph",
    intro: "A reference library of people. One page for each person, covering the whole of their working life and showing where the facts came from.",
    sections: [
      { heading: "One person, one page", text: "Careers do not stay in one lane. A performer may run for office; an engineer may govern a state. Each person has a single record that can hold every profession, credit and position." },
      { heading: "Free to read", text: "Nobody needs an account to search, read or share a profile." },
      { heading: "Anyone can apply", text: "You can apply for a profile of yourself or someone you represent. A person reviews every application against its evidence before anything is published." },
      { heading: "Open to correction", text: "Every profile has a correction link. Requests go to a reviewer, and a request never gives anyone the ability to edit a profile directly." },
    ],
  },
  "editorial-policy": {
    title: "Editorial policy",
    intro: "How a profile gets written, checked and published.",
    sections: [
      { heading: "Two people see every profile", text: "Editors write; a different member of staff reviews. Nobody can approve their own work, whatever their role." },
      { heading: "Sources", text: "A profile needs at least one source before it can be published. Office terms, election results and disputed facts are linked to specific references." },
      { heading: "What we do not guess", text: "We show only the precision a source supports, so some dates are a year alone. We never infer personal traits from a name or photograph." },
      { heading: "Pictures", text: "Each image records its rights holder and permitted use. When permission expires the image is removed and initials are shown instead." },
    ],
  },
  privacy: {
    title: "Privacy",
    intro: "What the site collects, and what it does not.",
    sections: [
      { heading: "Reading the site", text: "You can read without an account. Search usage is to be counted in aggregate, without storing what individual visitors typed." },
      { heading: "Sending a request", text: "The correction form asks for an email address so that a reviewer can reply. It is never shown publicly." },
      { heading: "Applying for a profile", text: "The details you mark for the profile become public if it is approved. Your email address and your relationship to the person do not." },
      { heading: "Retention", text: "The retention period for requests will be confirmed by the owner before launch." },
    ],
  },
  terms: {
    title: "Terms of use",
    intro: "The basis on which you can use WorldBiograph.",
    sections: [
      { heading: "Using the content", text: "You may link to and quote from profiles with credit. Images carry their own licences, listed on each profile." },
      { heading: "Accuracy", text: "Profiles are checked against their sources, but can contain errors. Please report any you find." },
    ],
  },
};
