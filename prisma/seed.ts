import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash("demo123", 12);

  // Seed users
  const admin = await prisma.user.upsert({
    where: { email: "admin@demo.com" },
    update: {},
    create: { name: "Admin User", email: "admin@demo.com", password, role: "ADMIN" },
  });

  const seller = await prisma.user.upsert({
    where: { email: "seller@demo.com" },
    update: {},
    create: { name: "Sarah Johnson", email: "seller@demo.com", password, role: "SELLER", phone: "+1 555-0100" },
  });

  await prisma.user.upsert({
    where: { email: "buyer@demo.com" },
    update: {},
    create: { name: "Mike Davis", email: "buyer@demo.com", password, role: "BUYER" },
  });

  // Seed properties
  const properties = [
    {
      title: "Luxury Penthouse with City Views",
      description: "Stunning penthouse in the heart of Manhattan with panoramic city views. Features chef kitchen, spa-like bathrooms, and private terrace.",
      price: 4500000, priceType: "SALE" as const, type: "APARTMENT" as const, status: "AVAILABLE" as const,
      bedrooms: 4, bathrooms: 3, area: 3200, address: "1 Central Park West", city: "New York", state: "NY",
      zipCode: "10023", latitude: 40.7699, longitude: -73.9814, parkingSpots: 2, isFeatured: true, yearBuilt: 2018,
      images: JSON.stringify(["https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800"]),
      features: JSON.stringify(["Pool", "Gym", "Concierge", "Rooftop Terrace", "Smart Home"]),
    },
    {
      title: "Modern Villa with Ocean Views",
      description: "Breathtaking oceanfront villa featuring an infinity pool, smart home technology, and direct beach access.",
      price: 8900, priceType: "RENT" as const, type: "VILLA" as const, status: "AVAILABLE" as const,
      bedrooms: 5, bathrooms: 4, area: 5800, address: "501 Ocean Drive", city: "Miami", state: "FL",
      zipCode: "33139", latitude: 25.7725, longitude: -80.1315, parkingSpots: 3, isFeatured: true, yearBuilt: 2020,
      images: JSON.stringify(["https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800"]),
      features: JSON.stringify(["Infinity Pool", "Beach Access", "Smart Home", "Guest Suite"]),
    },
    {
      title: "Beverly Hills Contemporary Estate",
      description: "World-class architectural masterpiece with resort-style amenities, home theater, and professional kitchen.",
      price: 12500000, priceType: "SALE" as const, type: "HOUSE" as const, status: "AVAILABLE" as const,
      bedrooms: 7, bathrooms: 8, area: 10200, address: "1200 Sunset Blvd", city: "Los Angeles", state: "CA",
      zipCode: "90069", latitude: 34.0907, longitude: -118.4162, parkingSpots: 6, isFeatured: true, yearBuilt: 2022,
      images: JSON.stringify(["https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=800"]),
      features: JSON.stringify(["Infinity Pool", "Home Theater", "Wine Cellar", "Staff Quarters", "Tennis Court"]),
    },
  ];

  for (const prop of properties) {
    await prisma.property.create({ data: { ...prop, sellerId: seller.id } });
  }

  console.log("✅ Database seeded successfully");
}

main().catch(console.error).finally(() => prisma.$disconnect());
