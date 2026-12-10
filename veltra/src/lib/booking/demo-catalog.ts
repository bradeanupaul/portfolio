import { calculateStayPrice } from "@/lib/pricing/engine";

export type DemoRoom = {
  id: string;
  slug: string;
  name: string;
  description: string;
  capacityMax: number;
  areaSqm: number;
  basePriceBan: number;
  image: string;
};

/** Static room catalog for the portfolio demo (no DB required). */
export const DEMO_ROOMS: DemoRoom[] = [
  {
    id: "demo-forest-room",
    slug: "forest-room",
    name: "Forest Room",
    description:
      "O cameră caldă, cu texturi naturale și priveliște spre pădure, creată pentru dimineți lente.",
    capacityMax: 2,
    areaSqm: 28,
    basePriceBan: 89000,
    image: "/images/rooms/forest-primary.webp",
  },
  {
    id: "demo-mountain-view-suite",
    slug: "mountain-view-suite",
    name: "Mountain View Suite",
    description:
      "Suită spațioasă cu ferestre panoramice și priveliște largă spre crestele munților.",
    capacityMax: 3,
    areaSqm: 42,
    basePriceBan: 129000,
    image: "/images/rooms/mountain-suite-primary.webp",
  },
  {
    id: "demo-panorama-loft",
    slug: "panorama-loft",
    name: "Panorama Loft",
    description:
      "Suită la etaj, cu geamuri generoase și o atmosferă contemporană, aproape de cer.",
    capacityMax: 4,
    areaSqm: 55,
    basePriceBan: 169000,
    image: "/images/rooms/panorama-loft-primary.webp",
  },
  {
    id: "demo-signature-residence",
    slug: "signature-residence",
    name: "Signature Residence",
    description:
      "Cea mai generoasă cazare VELTRA, cu lounge, confort elevat și intimitate totală.",
    capacityMax: 6,
    areaSqm: 78,
    basePriceBan: 239000,
    image: "/images/rooms/signature-residence-primary.webp",
  },
];

export function demoSearchRooms(checkIn: string, checkOut: string, guestCount: number) {
  return DEMO_ROOMS.filter((room) => room.capacityMax >= guestCount).map((room) => {
    const pricing = calculateStayPrice(room.basePriceBan, checkIn, checkOut, []);
    return {
      id: room.id,
      slug: room.slug,
      name: room.name,
      description: room.description,
      capacityMax: room.capacityMax,
      areaSqm: room.areaSqm,
      image: room.image,
      available: true,
      pricing,
    };
  });
}

export function demoReservationReference() {
  const stamp = Date.now().toString(36).toUpperCase();
  return `VELTRA-DEMO-${stamp.slice(-6)}`;
}
