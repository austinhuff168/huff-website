export type DevelopmentImage = {
  src: string;
  title: string;
  description?: string;
  category?: "Rendering" | "Site Plan" | "Floor Plan" | "Photo";
};

export type DevelopmentBuilding = {
  name: string;
  status: string;
  size?: string;
  use?: string;
  description?: string;
  image?: string;
};

export type Development = {
  title: string;
  slug: string;
  location: string;
  type: string;
  status: string;

  hero: string;

  eyebrow?: string;
  headline?: string;
  summary: string;

  acreage?: string;
  totalSize?: string;
  availability?: string;

  overview?: string[];

  buildings?: DevelopmentBuilding[];

  images: DevelopmentImage[];

  contact?: {
    name: string;
    title: string;
    email: string;
  };
};

export const developments: Development[] = [
  {
    title: "East Arrowhead Offices",
    slug: "arrowhead-offices",
    location: "Sioux Falls, South Dakota",
    type: "Office Development",
    status: "Planning · Design · Construction",

    hero: "/images/huffoffices/siouxfalls.jpg",

    eyebrow: "Current Development",
    headline: "A new office development in eastern Sioux Falls.",

    summary:
      "East Arrowhead Offices is a new commercial office development planned to provide flexible, modern space for businesses in a growing area of Sioux Falls.",

    acreage: "TBD",
    totalSize: "TBD",
    availability: "Space Available",

    overview: [
      "Flexible commercial office opportunities",
      "New construction",
      "Convenient Sioux Falls location",
      "Multiple building and tenant opportunities",
    ],

    buildings: [
      {
        name: "Building 01",
        status: "Available",
        size: "TBD",
        use: "Office",
        description:
          "Flexible office space designed to accommodate a variety of professional and commercial users.",
      },
    ],

    images: [
      /*
      ADD YOUR EAST ARROWHEAD IMAGES HERE.

      Example:

      {
        src: "/images/development/arrowhead/site-plan.jpg",
        title: "Overall Site Plan",
        description:
          "Overall development plan showing building locations, parking, access, and site circulation.",
        category: "Site Plan",
      },

      {
        src: "/images/development/arrowhead/building-01.jpg",
        title: "Building 01",
        description:
          "Concept rendering of the proposed office building.",
        category: "Rendering",
      },

      {
        src: "/images/development/arrowhead/building-01-floor-plan.jpg",
        title: "Building 01 Floor Plan",
        description:
          "Conceptual floor plan illustrating potential tenant configurations.",
        category: "Floor Plan",
      },
      */
    ],

    contact: {
      name: "Austin Huff",
      title: "Architect · Development Planning",
      email: "austin@huffconstructioninc.com",
    },
  },

  {
    title: "Brandon 90 Plaza",
    slug: "brandon-90-plaza",

    // UPDATE THIS ONCE WE CONFIRM THE EXACT LOCATION.
    location: "Brandon, South Dakota",

    type: "Commercial Development",
    status: "Planning",

    hero: "/images/development/brandonplaza_1.png",

    eyebrow: "Current Development",
    headline: "A new commercial development opportunity.",

    summary:
      "Brandon 90 Plaza is a planned commercial development offering opportunities for businesses seeking new space within a growing regional market.",

    acreage: "TBD",
    totalSize: "TBD",
    availability: "Opportunities Available",

    overview: [
      "Commercial development opportunity",
      "Flexible building and tenant configurations",
      "New construction",
      "Development planning underway",
    ],

    buildings: [
      {
        name: "Commercial Space",
        status: "Available",
        size: "TBD",
        use: "Commercial",
        description:
          "Flexible commercial space with configurations that can respond to future tenant needs.",
      },
    ],

    images: [
      {
        src: "/images/development/brandonplaza_1.png",
        title: "Brandon 90 Plaza",
        description:
          "Concept imagery for the proposed Brandon 90 Plaza development.",
        category: "Rendering",
      },

      /*
      ADD MORE IMAGES HERE.

      Example:

      {
        src: "/images/development/brandon/site-plan.jpg",
        title: "Overall Site Plan",
        description:
          "Concept site plan showing proposed buildings, parking, access, and circulation.",
        category: "Site Plan",
      },

      {
        src: "/images/development/brandon/floor-plan.jpg",
        title: "Concept Floor Plan",
        category: "Floor Plan",
      },
      */
    ],

    contact: {
      name: "Austin Huff",
      title: "Architect · Development Planning",
      email: "austin@huffconstructioninc.com",
    },
  },
];

export function getDevelopment(slug: string) {
  return developments.find((development) => development.slug === slug);
}