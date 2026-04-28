import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { BuyerDashboard } from "@/components/dashboard/BuyerDashboard";

export default async function BuyerPage() {
  const session = await auth();
  if (!session) redirect("/login");

  const [savedProperties, inquiries] = await Promise.all([
    prisma.savedProperty.findMany({
      where: { userId: session.user.id },
      include: { property: { include: { seller: { select: { name: true } } } } },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    prisma.inquiry.findMany({
      where: { buyerId: session.user.id },
      include: { property: { select: { id: true, title: true, city: true } } },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  return (
    <BuyerDashboard
      buyerName={session.user.name || "Buyer"}
      savedProperties={savedProperties.map((s) => ({
        ...s.property,
        images: JSON.parse(s.property.images || "[]"),
        features: JSON.parse(s.property.features || "[]"),
        createdAt: s.property.createdAt.toISOString(),
        updatedAt: s.property.updatedAt.toISOString(),
        savedAt: s.createdAt.toISOString(),
      }))}
      inquiries={inquiries.map((i) => ({
        ...i,
        createdAt: i.createdAt.toISOString(),
        updatedAt: i.updatedAt.toISOString(),
      }))}
    />
  );
}
