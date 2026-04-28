"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import { Building2, Plus, Eye, MessageSquare, TrendingUp, Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { formatPrice } from "@/lib/utils";

interface Props {
  properties: any[];
  sellerName: string;
}

export function SellerDashboard({ properties, sellerName }: Props) {
  const totalInquiries = properties.reduce((sum, p) => sum + (p.inquiryCount || 0), 0);
  const activeListings = properties.filter((p) => p.status === "AVAILABLE").length;

  const stats = [
    { icon: Building2, label: "Total Listings", value: properties.length, color: "from-blue-500 to-cyan-500" },
    { icon: Eye, label: "Active", value: activeListings, color: "from-emerald-500 to-teal-500" },
    { icon: MessageSquare, label: "Inquiries", value: totalInquiries, color: "from-violet-500 to-purple-600" },
    { icon: TrendingUp, label: "Views", value: "2.4K", color: "from-amber-500 to-orange-500" },
  ];

  return (
    <div className="min-h-screen bg-background pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-black">Welcome, {sellerName.split(" ")[0]} 👋</h1>
            <p className="text-sm text-muted-foreground">Manage your property listings</p>
          </div>
          <Link href="/dashboard/seller/new" className="self-start sm:self-auto">
            <Button size="sm">
              <Plus className="w-4 h-4" /> Add Property
            </Button>
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }} className="glass-card rounded-2xl p-6">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center mb-3`}>
                <s.icon className="w-5 h-5 text-white" />
              </div>
              <p className="text-2xl font-black">{s.value}</p>
              <p className="text-sm text-muted-foreground mt-0.5">{s.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Listings table */}
        <div className="glass-card rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-border flex items-center justify-between">
            <h2 className="font-bold">My Listings</h2>
          </div>

          {properties.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-4xl mb-4">🏠</p>
              <h3 className="font-bold mb-2">No listings yet</h3>
              <p className="text-muted-foreground text-sm mb-4">Add your first property to start selling</p>
              <Link href="/dashboard/seller/new">
                <Button size="sm"><Plus className="w-4 h-4" /> Add Property</Button>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border text-xs text-muted-foreground uppercase tracking-wide">
                    <th className="text-left px-6 py-3">Property</th>
                    <th className="text-left px-6 py-3">Price</th>
                    <th className="text-left px-6 py-3">Status</th>
                    <th className="text-left px-6 py-3">Inquiries</th>
                    <th className="text-right px-6 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {properties.map((p) => (
                    <tr key={p.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-medium text-sm">{p.title}</p>
                          <p className="text-xs text-muted-foreground">{p.city}, {p.state}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm font-bold text-primary">{formatPrice(p.price, p.priceType)}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`text-xs px-2 py-1 rounded-lg font-semibold ${
                          p.status === "AVAILABLE" ? "bg-emerald-500/10 text-emerald-500" :
                          p.status === "PENDING" ? "bg-amber-500/10 text-amber-500" :
                          "bg-red-500/10 text-red-500"
                        }`}>{p.status}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-muted-foreground">{p.inquiryCount || 0}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Link href={`/properties/${p.id}`}
                            className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
                            <Eye className="w-4 h-4" />
                          </Link>
                          <Link href={`/dashboard/seller/edit/${p.id}`}
                            className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
                            <Edit className="w-4 h-4" />
                          </Link>
                          <button className="p-2 rounded-lg hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-destructive">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
