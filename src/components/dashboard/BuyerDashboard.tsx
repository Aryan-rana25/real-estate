"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import { Heart, MessageSquare, Search, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { PropertyCard } from "@/components/properties/PropertyCard";
import { formatPrice } from "@/lib/utils";

interface Props {
  buyerName: string;
  savedProperties: any[];
  inquiries: any[];
}

export function BuyerDashboard({ buyerName, savedProperties, inquiries }: Props) {
  const stats = [
    { icon: Heart, label: "Saved", value: savedProperties.length, color: "from-red-500 to-rose-500" },
    { icon: MessageSquare, label: "Inquiries", value: inquiries.length, color: "from-blue-500 to-cyan-500" },
    { icon: Search, label: "Searches", value: "42", color: "from-violet-500 to-purple-600" },
    { icon: TrendingUp, label: "Viewed", value: "128", color: "from-amber-500 to-orange-500" },
  ];

  return (
    <div className="min-h-screen bg-background pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-black">Hey, {buyerName.split(" ")[0]} 👋</h1>
            <p className="text-sm text-muted-foreground">Your property journey</p>
          </div>
          <Link href="/properties" className="self-start sm:self-auto">
            <Button size="sm"><Search className="w-4 h-4" /> Browse Properties</Button>
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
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

        {/* Saved properties */}
        <div className="mb-10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-bold text-lg">Saved Properties</h2>
            <Link href="/properties" className="text-sm text-primary hover:underline">View all</Link>
          </div>
          {savedProperties.length === 0 ? (
            <div className="glass-card rounded-2xl p-12 text-center">
              <p className="text-4xl mb-4">❤️</p>
              <h3 className="font-bold mb-2">No saved properties</h3>
              <p className="text-muted-foreground text-sm mb-4">Save properties you love to revisit them later</p>
              <Link href="/properties">
                <Button size="sm"><Search className="w-4 h-4" /> Browse Properties</Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {savedProperties.map((p, i) => <PropertyCard key={p.id} property={p} index={i} />)}
            </div>
          )}
        </div>

        {/* Inquiries */}
        <div>
          <h2 className="font-bold text-lg mb-4">My Inquiries</h2>
          {inquiries.length === 0 ? (
            <div className="glass-card rounded-2xl p-8 text-center">
              <p className="text-3xl mb-3">💬</p>
              <p className="text-muted-foreground text-sm">No inquiries sent yet</p>
            </div>
          ) : (
            <div className="glass-card rounded-2xl overflow-hidden">
              <div className="divide-y divide-border">
                {inquiries.map((inquiry) => (
                  <div key={inquiry.id} className="px-6 py-4 flex items-center gap-4 hover:bg-muted/30 transition-colors">
                    <div className="w-9 h-9 rounded-xl bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                      <MessageSquare className="w-4 h-4 text-blue-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{inquiry.property?.title}</p>
                      <p className="text-xs text-muted-foreground">{inquiry.property?.city} · {new Date(inquiry.createdAt).toLocaleDateString()}</p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-lg font-semibold flex-shrink-0 ${
                      inquiry.status === "RESPONDED" ? "bg-emerald-500/10 text-emerald-500" :
                      inquiry.status === "PENDING" ? "bg-amber-500/10 text-amber-500" :
                      "bg-muted text-muted-foreground"
                    }`}>{inquiry.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
