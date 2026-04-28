export type Role = "ADMIN" | "SELLER" | "BUYER";
export type PropertyType = "HOUSE" | "APARTMENT" | "CONDO" | "VILLA" | "TOWNHOUSE" | "LAND" | "COMMERCIAL";
export type PropertyStatus = "AVAILABLE" | "PENDING" | "SOLD" | "RENTED";
export type PriceType = "SALE" | "RENT";

export interface Property {
  id: string;
  title: string;
  description: string;
  price: number;
  priceType: PriceType;
  type: PropertyType;
  status: PropertyStatus;
  bedrooms: number;
  bathrooms: number;
  area: number;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  latitude?: number;
  longitude?: number;
  images: string[];
  features: string[];
  yearBuilt?: number;
  parkingSpots: number;
  isFeatured: boolean;
  sellerId: string;
  seller?: {
    id: string;
    name: string | null;
    image: string | null;
    phone: string | null;
  };
  createdAt: string;
}

export interface User {
  id: string;
  name: string | null;
  email: string;
  role: Role;
  image: string | null;
  phone: string | null;
  bio: string | null;
  createdAt: string;
}

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      role: string;
    };
  }
}
