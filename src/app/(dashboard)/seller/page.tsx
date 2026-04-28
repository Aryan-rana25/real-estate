import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { SellerDashboard } from "@/components/dashboard/SellerDashboard";

export default async function SellerPage() {
  const session = await auth();
  if (!session || session.user.role !== "SELLER") redirect("/login");

  const properties = await prisma.property.findMany({
    where: { sellerId: session.user.id },
    include: { _count: { select: { inquiries: true } } },
    orderBy: { createdAt: "desc" },
  });

  const mapped = properties.map((p) => ({
    ...p,
    images: JSON.parse(p.images || "[]"),
    features: JSON.parse(p.features || "[]"),
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
    inquiryCount: p._count.inquiries,
  }));

  return <SellerDashboard properties={mapped} sellerName={session.user.name || "Seller"} />;
}
