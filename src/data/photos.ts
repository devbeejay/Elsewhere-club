export type PhotoId =
  | "table"
  | "bread"
  | "clay"
  | "cove"
  | "sauna"
  | "steam"
  | "naples"
  | "huts"
  | "drums"
  | "boats"
  | "indigo";

export interface PhotoInfo {
  alt: string;
  /** Size of the largest file, so the browser can reserve the space. */
  width: number;
  height: number;
  /** Widths on disk, as `/photos/{id}-{width}.webp`. */
  widths: number[];
  /** Average colour, shown while the photo loads. */
  color: string;
  title: string;
  author: string;
  license: string;
  licenseUrl: string;
  source: string;
}

/**
 * Openly licensed photos, cropped and resized. They stand in for the trips and don't show real
 * Elsewhere Club guests or hosts. CC BY photos must stay credited on `/photo-credits`.
 */
export const photos: Record<PhotoId, PhotoInfo> = {
  table: {
    alt: "A shared dinner at a long table, with bread, wine and candlelight",
    width: 1600,
    height: 1200,
    widths: [480, 960, 1200, 1600],
    color: "#827972",
    title: "Gourmet meal and white wine",
    author: "Jay Wennington",
    license: "CC0",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    source: "https://commons.wikimedia.org/wiki/File:Gourmet_meal_and_white_wine_(Unsplash).jpg",
  },
  bread: {
    alt: "Hands kneading dough on a floured table",
    width: 1600,
    height: 1000,
    widths: [480, 960, 1200, 1600],
    color: "#554a41",
    title: "Baker woman's hands kneading bread dough",
    author: "Shixart1985",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
    source:
      "https://commons.wikimedia.org/wiki/File:Baker_woman%27s_hands_kneading_bread_dough.jpg",
  },
  clay: {
    alt: "Two hands shaping wet clay on a spinning potter’s wheel, seen from above",
    width: 1600,
    height: 1200,
    widths: [480, 960, 1200, 1600],
    color: "#a28172",
    title: "Making pottery",
    author: "Jared Sluyter",
    license: "CC0",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    source: "https://commons.wikimedia.org/wiki/File:Making_pottery_(Unsplash).jpg",
  },
  cove: {
    alt: "A quiet beach on Sifnos, with clear water and white houses across the bay",
    width: 960,
    height: 600,
    widths: [480, 960],
    color: "#96948e",
    title: "Sifnos",
    author: "Daquella manera",
    license: "CC0",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    source: "https://www.flickr.com/photos/62518311@N00/207616322",
  },
  sauna: {
    alt: "Wooden steps leading down to a dark timber sauna beside a still lake in Finland",
    width: 1600,
    height: 1200,
    widths: [480, 960, 1200, 1600],
    color: "#95908d",
    title: "Eerikkilä, Tammela, Finland (03)",
    author: "Kanta-Hämeen kuvapankki",
    license: "CC0",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    source: "https://commons.wikimedia.org/wiki/File:Eerikkil%C3%A4,_Tammela,_Finland_(03).jpg",
  },
  steam: {
    alt: "The inside of a wooden sauna, with a bucket and ladle beside the hot stones",
    width: 960,
    height: 600,
    widths: [480, 960],
    color: "#643414",
    title: "Sauna at Hotel Arthur",
    author: "Hotel Arthur Helsinki",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
    source: "https://www.flickr.com/photos/88467564@N06/9314082768",
  },
  naples: {
    alt: "A blistered margherita pizza on a wooden table in the sun",
    width: 1600,
    height: 1200,
    widths: [480, 960, 1200, 1600],
    color: "#9c6942",
    title: "L'Oro di Napoli - January 2025 - Sarah Stierch 17",
    author: "Missvain",
    license: "CC0",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    source:
      "https://commons.wikimedia.org/wiki/File:L%27Oro_di_Napoli_-_January_2025_-_Sarah_Stierch_17.jpg",
  },
  huts: {
    alt: "A lone walker crossing a high meadow in the Julian Alps",
    width: 1600,
    height: 1200,
    widths: [480, 960, 1200, 1600],
    color: "#a2abaa",
    title: "Walking up to Dom Planika hut",
    author: "NH53",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
    source:
      "https://commons.wikimedia.org/wiki/File:Walking_up_to_Dom_Planika_hut_(5143602839).jpg",
  },
  drums: {
    alt: "A drummer’s hands just above two drums, in evening light",
    width: 1600,
    height: 1200,
    widths: [480, 960, 1200, 1600],
    color: "#4b3b35",
    title: "Sunday Drum Circle",
    author: "William Neuheisel",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
    source: "https://commons.wikimedia.org/wiki/File:Sunday_Drum_Circle_(4677439616).jpg",
  },
  boats: {
    alt: "People paddling canoes through palm-lined backwaters in Kerala",
    width: 909,
    height: 682,
    widths: [480, 909],
    color: "#a3a39a",
    title: "In the small canals - Kerala backwaters",
    author: "Christian Haugen",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
    source: "https://www.flickr.com/photos/34073237@N04/3287593312",
  },
  indigo: {
    alt: "A deep vat of foaming indigo dye in a Japanese workshop",
    width: 1600,
    height: 1200,
    widths: [480, 960, 1200, 1600],
    color: "#7d838c",
    title: "Indigobad från Japan",
    author: "Petra Holmberg, Statens museer för världskultur",
    license: "CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
    source: "https://commons.wikimedia.org/wiki/File:Indigobad_fr%C3%A5n_Japan.jpg",
  },
};
