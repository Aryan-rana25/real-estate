"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import { Users, Building2, MessageSquare, TrendingUp, Eye, Shield } from "lucide-react";
import { formatPrice } from "@/lib/utils";

interface Props {
  stats: { usersCount: number; propertiesCount: number; inquiriesCount: number };
  recentUsers: { id: string; name: string | null; email: string; role: string; createdAt: string }[];
  recentProperties: any[];
}

export function AdminDashboard({ stats, recentUsers, recentProperties }: Props) {
  const cards = [
    { icon: Users, label: "Total Users", value: stats.usersCount, color: "from-blue-500 to-cyan-500", change: "+12%" },
    { icon: Building2, label: "Properties", value: stats.propertiesCount, color: "from-violet-500 to-purple-600", change: "+8%" },
    { icon: MessageSquare, label: "Inquiries", value: stats.inquiriesCount, color: "from-amber-500 to-orange-500", change: "+24%" },
    { icon: TrendingUp, label: "Revenue", value: "$2.4M", color: "from-emerald-500 to-teal-500", change: "+18%" },
  ];

  return (
    <div className="min-h-screen bg-background pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-black">Admin Dashboard</h1>
            <p className="text-sm text-muted-foreground">Platform overview & management</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {cards.map((card, i) => (
            <motion.div key={card.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }} className="glass-card rounded-2xl p-6">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center mb-3`}>
                <card.icon className="w-5 h-5 text-white" />
              </div>
              <p className="text-2xl font-black">{typeof card.value === "number" ? card.value.toLocaleString() : card.value}</p>
              <p className="text-sm text-muted-foreground mt-0.5">{card.label}</p>
              <span className="text-xs text-emerald-500 font-semibold">{card.change}</span>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Users */}
          <div className="glass-card rounded-2xl p-6">
            <h2 className="font-bold mb-4">Recent Users</h2>
            <div className="space-y-3">
              {recentUsers.map((user) => (
                <div key={user.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 transition-colors">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                    {user.name?.[0]?.toUpperCase() || "U"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{user.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-lg font-semibold capitalize ${
                    user.role === "ADMIN" ? "bg-red-500/10 text-red-500" :
                    user.role === "SELLER" ? "bg-amber-500/10 text-amber-500" :
                    "bg-blue-500/10 text-blue-500"
                  }`}>{user.role.toLowerCase()}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Properties */}
          <div className="glass-card rounded-2xl p-6">
            <h2 className="font-bold mb-4">Recent Properties</h2>
            <div className="space-y-3">
              {recentProperties.map((property) => (
                <Link key={property.id} href={`/properties/${property.id}`}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 transition-colors group">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-blue-600 flex items-center justify-center flex-shrink-0">
                    <Building2 className="w-4 h-4 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate group-hover:text-primary transition-colors">{property.title}</p>
                    <p className="text-xs text-muted-foreground">{property.city} · {property.seller?.name}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-bold text-primary">{formatPrice(property.price, property.priceType)}</p>
                    <Eye className="w-3 h-3 text-muted-foreground ml-auto mt-0.5" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
