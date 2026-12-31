import type { Story } from "@/lib/types";

export const stories: Story[] = [
  {
    slug: "what-happened-in-1913", title: "1913: a letter, a film, a prize and a birth", published: "2026-12-28", author: "WorldBiograph editors",
    dek: "Four of the people on this site had a year that changed everything, and it was the same year.",
    cover: "srinivasa-ramanujan", people: ["srinivasa-ramanujan", "dadasaheb-phalke", "rabindranath-tagore", "jesse-owens"],
    body: [
      { heading: "January: a letter from Madras", text: ["Srinivasa Ramanujan was a clerk at the Madras Port Trust when he posted several pages of theorems to G. H. Hardy in Cambridge. Hardy did not know the name. He did recognise the quality of the mathematics, and within a year or so Ramanujan was in England."] },
      { heading: "May: a film in Bombay", text: ["On 3 May, Dadasaheb Phalke’s Raja Harishchandra opened in Bombay. He had gone to London the year before to learn how films were made. It is widely regarded as the first full-length Indian feature."] },
      { heading: "September: a birth in Alabama", text: ["James Cleveland Owens was born in Oakville, Alabama, on 12 September. The world would come to know him as Jesse, 23 years later, in Berlin."] },
      { heading: "November: a prize for a poet", text: ["Rabindranath Tagore was awarded the Nobel Prize in Literature. He was the first laureate from outside Europe, and it came only a year after his own English version of Gitanjali appeared."] },
    ],
  },
  {
    slug: "when-the-record-disagrees", title: "What we do when the record disagrees", published: "2026-12-28", author: "WorldBiograph editors",
    dek: "Two dates on this site look simple and are not. Here is how each one was settled, and what the profile tells you.",
    cover: "amelia-earhart", people: ["m-visvesvaraya", "amelia-earhart"],
    body: [
      { heading: "A birthday with two years", text: ["Some records put M. Visvesvaraya’s birth in 1860, others in 1861. The day, 15 September, is not in doubt: India marks it as Engineers’ Day. His profile uses 1861 and says that the other date exists."] },
      { heading: "A death nobody saw", text: ["Amelia Earhart disappeared on 2 July 1937. A court declared her dead on 5 January 1939. Databases need one date of death, but readers deserve both, so her timeline shows the disappearance and the ruling as separate events."] },
      { heading: "The rule", text: ["When a source gives only a year, we show only a year. When sources conflict, the profile says so in plain words. If you have better evidence, every profile has a correction link."] },
    ],
  },
  {
    slug: "two-careers-one-page", title: "Two careers, one page", published: "2026-12-28", author: "WorldBiograph editors",
    dek: "A dancer in the Resistance, a poet in Government House, a biologist in parliament. Why a person gets a single record here.",
    cover: "josephine-baker", people: ["josephine-baker", "sarojini-naidu", "wangari-maathai"],
    body: [
      { text: ["Look up Josephine Baker in a film database and you will find a performer. Look her up in a military history and you will find someone else. On WorldBiograph she has one page, and both lives are on it."] },
      { heading: "Poet, then governor", text: ["Sarojini Naidu was known for her verse long before she held office. She presided over the Indian National Congress in 1925 and died in 1949 as Governor of the United Provinces. Her books and her offices sit on the same timeline."] },
      { heading: "Scientist, then campaigner", text: ["Wangari Maathai earned a doctorate in 1971, founded the Green Belt Movement in 1977 and entered parliament after the 2002 election. Browse by scientist, activist or politician and you will reach the same profile."] },
    ],
  },
];
