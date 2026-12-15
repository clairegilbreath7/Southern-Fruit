/* ------------------------------------------------------------------
   SOUTHERN FRUIT — volume list
   ------------------------------------------------------------------
   Each volume's pages live in zines/vol1/, zines/vol2/, ... named
   page-01.jpg, page-02.jpg, and so on (exported from the print PDFs).

   If you add or remove pages, change `pageCount`.
   To change a volume's color, change `color`. Every page is printed
   on that color, except page numbers listed in `untinted`.

   On wide screens the viewer shows the cover alone, then two-page
   spreads (2–3, 4–5, ...), like holding the printed zine.
   On phones it shows one page at a time.
------------------------------------------------------------------- */

function pageList(folder, count) {
  const pages = [];
  for (let i = 1; i <= count; i++) {
    pages.push(`${folder}/page-${String(i).padStart(2, "0")}.jpg`);
  }
  return pages;
}

const VOLUMES = [
  {
    id: 1,
    name: "Volume One",
    subtitle: "Essay Excerpts on Southern Queerness",
    fruit: "peach",
    color: "#C92119",
    pages: pageList("zines/vol1", 20),
  },
  {
    id: 2,
    name: "Volume Two",
    subtitle: "A Collection of Queer Southerner Survey Feedback",
    fruit: "banana",
    color: "#E8B420",
    pages: pageList("zines/vol2", 32),
  },
  {
    id: 3,
    name: "Volume Three",
    subtitle: "Cultural Comparisons between Queerness & Southernness",
    fruit: "kiwi",
    color: "#EE8DAD",          /* pink paper */
    pages: pageList("zines/vol3", 24),
    untinted: [10, 11, 12, 13, 14, 15, 16, 17],   // full-color photo pages
  },
  {
    id: 4,
    name: "Volume Four",
    subtitle: "A Southern Queer History Lesson",
    fruit: "orange",
    color: "#62B1DD",          /* blue paper */
    pages: pageList("zines/vol4", 20),
  },
];
