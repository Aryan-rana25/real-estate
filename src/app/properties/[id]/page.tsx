import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PropertyDetail } from "@/components/properties/PropertyDetail";
import { MOCK_PROPERTIES } from "@/lib/mock-properties";

export default async function PropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  // Try real DB first; fall back to mock data if DB is unavailable or property not found
  try {
    const property = await prisma.property.findUnique({
      where: { id },
      include: { seller: { select: { id: true, name: true, image: true, phone: true, email: true } } },
    });

    if (property) {
      const serialized = {
        ...property,
        images: JSON.parse(property.images || "[]"),
        features: JSON.parse(property.features || "[]"),
        createdAt: property.createdAt.toISOString(),
        updatedAt: property.updatedAt.toISOString(),
      };
      return <PropertyDetail property={serialized as any} />;
    }
  } catch {
    // DB not configured — fall through to mock data
  }

  const mock = MOCK_PROPERTIES.find((p) => p.id === id);
  if (!mock) notFound();

  return <PropertyDetail property={mock as any} />;
}
