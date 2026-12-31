import type { Collection, Term } from "@/lib/types";
import { countryNames } from "./countries";

export const professions: Term[] = [
  { slug: "activist", name: "Activist", plural: "Activists", intro: "People who organised, protested and campaigned to change the terms on which others lived." },
  { slug: "artist", name: "Artist", plural: "Artists", intro: "Painters, sculptors and makers of images." },
  { slug: "athlete", name: "Athlete", plural: "Athletes", intro: "Careers measured in seconds, metres, goals and medals." },
  { slug: "aviator", name: "Aviator", plural: "Aviators", intro: "Pilots who flew routes nobody had flown before." },
  { slug: "designer", name: "Designer", plural: "Designers", intro: "People who shape objects, clothes, buildings and screens." },
  { slug: "doctor", name: "Doctor", plural: "Doctors", intro: "Physicians, surgeons and people who changed how care is given." },
  { slug: "educator", name: "Educator", plural: "Educators", intro: "Teachers and founders of schools who changed how people learn." },
  { slug: "engineer", name: "Engineer", plural: "Engineers", intro: "Builders of dams, motors and networks." },
  { slug: "entrepreneur", name: "Entrepreneur", plural: "Entrepreneurs", intro: "Founders, and the companies that outlived them." },
  { slug: "filmmaker", name: "Filmmaker", plural: "Filmmakers", intro: "Directors, producers and writers for the screen." },
  { slug: "journalist", name: "Journalist", plural: "Journalists", intro: "Reporters, editors and broadcasters." },
  { slug: "lawyer", name: "Lawyer", plural: "Lawyers", intro: "Advocates, jurists and judges." },
  { slug: "musician", name: "Musician", plural: "Musicians", intro: "Composers, singers and players." },
  { slug: "performer", name: "Performer", plural: "Performers", intro: "Actors, dancers and entertainers, with their stage and screen credits." },
  { slug: "politician", name: "Politician", plural: "Politicians", intro: "Office holders, with every position dated and past terms kept apart from current ones." },
  { slug: "public-servant", name: "Public servant", plural: "Public servants", intro: "Careers spent in administration, defence and service." },
  { slug: "scientist", name: "Scientist", plural: "Scientists", intro: "Researchers and mathematicians, and what they found." },
  { slug: "writer", name: "Writer", plural: "Writers", intro: "Poets, novelists and essayists, with their published work." },
];

type Country = Term & { code: string };
const described: Country[] = [
  { code: "FR", slug: "france", name: "France", intro: "People who were born, worked or made their name in France." },
  { code: "GB", slug: "united-kingdom", name: "United Kingdom", intro: "People who were born, worked or made their name in the United Kingdom." },
  { code: "IN", slug: "india", name: "India", intro: "Writers, reformers, engineers and athletes associated with India, before and after independence." },
  { code: "IT", slug: "italy", name: "Italy", intro: "People who were born, worked or made their name in Italy." },
  { code: "JP", slug: "japan", name: "Japan", intro: "People who were born, worked or made their name in Japan." },
  { code: "KE", slug: "kenya", name: "Kenya", intro: "People who were born, worked or made their name in Kenya." },
  { code: "MX", slug: "mexico", name: "Mexico", intro: "People who were born, worked or made their name in Mexico." },
  { code: "PK", slug: "pakistan", name: "Pakistan", intro: "People who were born, worked or made their name in Pakistan." },
  { code: "PL", slug: "poland", name: "Poland", intro: "People who were born, worked or made their name in Poland." },
  { code: "RS", slug: "serbia", name: "Serbia", intro: "People associated with Serbia by birth, heritage or work." },
  { code: "US", slug: "united-states", name: "United States", intro: "People who were born, worked or made their name in the United States." },
  { code: "ZA", slug: "south-africa", name: "South Africa", intro: "People who were born, worked or made their name in South Africa." },
];

const slugOf = (s: string) => s.normalize("NFD").replace(/[^\w\s-]/g, "").toLowerCase().trim().replace(/\s+/g, "-");
export const countries: Country[] = countryNames.map(([code, name]) =>
  described.find((c) => c.code === code) ?? { code, name, slug: slugOf(name), intro: `People who were born, worked or made their name in ${name}.` });

export const collections: Collection[] = [
  { slug: "nobel-laureates", title: "Nobel laureates", intro: "A poet, a physicist, a president, a tree planter and a schoolgirl. Five people the prize committees picked out, and what each did before and after the call.", people: ["marie-curie", "rabindranath-tagore", "nelson-mandela", "wangari-maathai", "malala-yousafzai"] },
  { slug: "makers-of-modern-india", title: "Makers of modern India", intro: "The Constitution, the dams, the steelworks, the songs. Seven lives that shaped the country before and after 1947.", people: ["b-r-ambedkar", "sarojini-naidu", "m-visvesvaraya", "jamsetji-tata", "rabindranath-tagore", "dhyan-chand", "dadasaheb-phalke"] },
  { slug: "stage-and-screen", title: "Stage and screen", intro: "Four careers that begin before sound came to film and end in the age of colour television.", people: ["josephine-baker", "charlie-chaplin", "akira-kurosawa", "dadasaheb-phalke"] },
];
