import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { AdminDashboard } from "@/components/dashboard/AdminDashboard";

export default async function AdminPage() {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") redirect("/login");

  const [usersCount, propertiesCount, inquiriesCount] = await Promise.all([
    prisma.user.count(),
    prisma.property.count(),
    prisma.inquiry.count(),
  ]);

  const recentUsers = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 5,
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });

  const recentProperties = await prisma.property.findMany({
    orderBy: { createdAt: "desc" },
    take: 5,
    include: { seller: { select: { name: true } } },
  });

  return (
    <AdminDashboard
      stats={{ usersCount, propertiesCount, inquiriesCount }}
      recentUsers={recentUsers.map(u => ({ ...u, createdAt: u.createdAt.toISOString() }))}
      recentProperties={recentProperties.map(p => ({
        ...p,
        images: JSON.parse(p.images || "[]"),
        features: JSON.parse(p.features || "[]"),
        createdAt: p.createdAt.toISOString(),
        updatedAt: p.updatedAt.toISOString(),
      }))}
    />
  );
}
