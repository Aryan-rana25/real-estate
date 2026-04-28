import { Property } from "@/types";

export type PropertyWithSeller = Property & {
  seller: { id: string; name: string | null; image: string | null; phone: string | null; email: string };
};

export const MOCK_PROPERTIES: PropertyWithSeller[] = [
  {
    id: "1", title: "Luxury Penthouse with City Views", description: "Stunning penthouse in the heart of Manhattan with breathtaking panoramic views. Features designer finishes, chef's kitchen, and a private terrace overlooking Central Park.",
    price: 4500000, priceType: "SALE", type: "APARTMENT", status: "AVAILABLE", bedrooms: 4, bathrooms: 3,
    area: 3200, address: "1 Central Park West", city: "New York", state: "NY", zipCode: "10023",
    country: "US", images: ["https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800"],
    features: ["Pool", "Gym", "Concierge", "24hr Doorman", "Private Terrace"],
    parkingSpots: 2, isFeatured: true, sellerId: "s1", yearBuilt: 2018, createdAt: new Date().toISOString(),
    seller: { id: "s1", name: "James Harrison", image: null, phone: "+1 (212) 555-0101", email: "james@estatex.com" },
  },
  {
    id: "2", title: "Modern Villa with Ocean Views", description: "Breathtaking oceanfront villa with floor-to-ceiling windows, infinity pool, and direct beach access. Fully smart-home equipped with premium finishes throughout.",
    price: 8900, priceType: "RENT", type: "VILLA", status: "AVAILABLE", bedrooms: 5, bathrooms: 4,
    area: 5800, address: "501 Ocean Drive", city: "Miami", state: "FL", zipCode: "33139",
    country: "US", images: ["https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800"],
    features: ["Infinity Pool", "Beach Access", "Smart Home", "Home Theater", "Wine Cellar"],
    parkingSpots: 3, isFeatured: true, sellerId: "s2", yearBuilt: 2021, createdAt: new Date().toISOString(),
    seller: { id: "s2", name: "Sofia Martinez", image: null, phone: "+1 (305) 555-0202", email: "sofia@estatex.com" },
  },
  {
    id: "3", title: "Downtown Loft — Exposed Brick", description: "Industrial chic loft in the heart of SoHo. Features exposed brick, polished concrete floors, soaring 14-ft ceilings, and a chef's kitchen with Miele appliances.",
    price: 1850000, priceType: "SALE", type: "APARTMENT", status: "AVAILABLE", bedrooms: 2, bathrooms: 2,
    area: 1800, address: "88 Spring St", city: "New York", state: "NY", zipCode: "10012",
    country: "US", images: ["https://images.unsplash.com/photo-1560185007-cde436f6a4d0?w=800"],
    features: ["Exposed Brick", "High Ceilings", "Chef Kitchen", "Rooftop Access"],
    parkingSpots: 1, isFeatured: false, sellerId: "s3", yearBuilt: 2015, createdAt: new Date().toISOString(),
    seller: { id: "s3", name: "David Chen", image: null, phone: "+1 (212) 555-0303", email: "david@estatex.com" },
  },
  {
    id: "4", title: "Beverly Hills Contemporary Estate", description: "Architectural masterpiece in the most prestigious zip code. Designed by award-winning architect, this estate features resort-style amenities and unrivaled privacy.",
    price: 12500000, priceType: "SALE", type: "HOUSE", status: "AVAILABLE", bedrooms: 7, bathrooms: 8,
    area: 10200, address: "1200 Sunset Blvd", city: "Los Angeles", state: "CA", zipCode: "90069",
    country: "US", images: ["https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=800"],
    features: ["Infinity Pool", "Home Theater", "Wine Cellar", "Gym", "Guest House", "Smart Home"],
    parkingSpots: 6, isFeatured: true, sellerId: "s4", yearBuilt: 2022, createdAt: new Date().toISOString(),
    seller: { id: "s4", name: "Rachel Kim", image: null, phone: "+1 (310) 555-0404", email: "rachel@estatex.com" },
  },
  {
    id: "5", title: "Chicago Riverwalk Condo", description: "Stunning river views in the heart of the Loop. This sophisticated condo offers luxury finishes, floor-to-ceiling windows, and access to world-class building amenities.",
    price: 3200, priceType: "RENT", type: "CONDO", status: "AVAILABLE", bedrooms: 2, bathrooms: 2,
    area: 1400, address: "333 N Michigan Ave", city: "Chicago", state: "IL", zipCode: "60601",
    country: "US", images: ["https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800"],
    features: ["River View", "Rooftop Deck", "Doorman", "Fitness Center", "Concierge"],
    parkingSpots: 1, isFeatured: false, sellerId: "s5", yearBuilt: 2019, createdAt: new Date().toISOString(),
    seller: { id: "s5", name: "Marcus Johnson", image: null, phone: "+1 (312) 555-0505", email: "marcus@estatex.com" },
  },
  {
    id: "6", title: "Austin Hill Country Retreat", description: "Nestled on 5 scenic acres in the Texas Hill Country, this stunning retreat offers sweeping views, a resort-style pool, and a separate guest house — a rare find.",
    price: 2100000, priceType: "SALE", type: "HOUSE", status: "AVAILABLE", bedrooms: 4, bathrooms: 3,
    area: 4100, address: "7801 Ranch Rd", city: "Austin", state: "TX", zipCode: "78737",
    country: "US", images: ["https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?w=800"],
    features: ["5 Acres", "Pool", "Guest House", "Hill Country Views", "Workshop"],
    parkingSpots: 4, isFeatured: false, sellerId: "s6", yearBuilt: 2017, createdAt: new Date().toISOString(),
    seller: { id: "s6", name: "Emily Watson", image: null, phone: "+1 (512) 555-0606", email: "emily@estatex.com" },
  },
];
