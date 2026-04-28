import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "12");
  const type = searchParams.get("type") || undefined;
  const priceType = searchParams.get("priceType") || undefined;
  const city = searchParams.get("city") || undefined;
  const minPrice = searchParams.get("minPrice") ? parseFloat(searchParams.get("minPrice")!) : undefined;
  const maxPrice = searchParams.get("maxPrice") ? parseFloat(searchParams.get("maxPrice")!) : undefined;
  const bedrooms = searchParams.get("bedrooms") ? parseInt(searchParams.get("bedrooms")!) : undefined;

  const where: any = { status: "AVAILABLE" };
  if (type) where.type = type;
  if (priceType) where.priceType = priceType;
  if (city) where.city = { contains: city, mode: "insensitive" };
  if (minPrice !== undefined || maxPrice !== undefined) {
    where.price = {};
    if (minPrice !== undefined) where.price.gte = minPrice;
    if (maxPrice !== undefined) where.price.lte = maxPrice;
  }
  if (bedrooms) where.bedrooms = { gte: bedrooms };

  const [total, properties] = await Promise.all([
    prisma.property.count({ where }),
    prisma.property.findMany({
      where,
      include: { seller: { select: { id: true, name: true, image: true, phone: true } } },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  const mapped = properties.map((p) => ({
    ...p,
    images: JSON.parse(p.images || "[]"),
    features: JSON.parse(p.features || "[]"),
  }));

  return NextResponse.json({ properties: mapped, total, page, pages: Math.ceil(total / limit) });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session || session.user.role !== "SELLER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const property = await prisma.property.create({
    data: {
      ...body,
      sellerId: session.user.id,
      images: JSON.stringify(body.images || []),
      features: JSON.stringify(body.features || []),
    },
  });

  return NextResponse.json(property, { status: 201 });
}
