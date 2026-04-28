"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import {
  Bed, Bath, Maximize2, MapPin, Calendar, Car,
  Heart, Share2, Phone, Mail, Star, ChevronLeft, ChevronRight, Check
} from "lucide-react";
import { Property } from "@/types";
import { formatPrice, formatArea } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

interface PropertyDetailProps {
  property: Property & { seller: { name: string | null; phone: string | null; email: string } };
}

export function PropertyDetail({ property }: PropertyDetailProps) {
  const [imgIdx, setImgIdx] = useState(0);
  const [saved, setSaved] = useState(false);
  const [inquiry, setInquiry] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);

  const images = property.images.length > 0 ? property.images : [];

  const handleInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div className="min-h-screen bg-background pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Link href="/properties" className="hover:text-primary transition-colors">Properties</Link>
          <span>/</span>
          <span className="text-foreground truncate">{property.title}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left — images + details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Image gallery */}
            <div className="relative rounded-2xl overflow-hidden bg-muted aspect-[16/9]">
              {images.length > 0 ? (
                <>
                  <Image
                    src={images[imgIdx]}
                    alt={property.title}
                    fill
                    className="object-cover"
                    priority
                  />
                  {images.length > 1 && (
                    <>
                      <button onClick={() => setImgIdx(i => (i - 1 + images.length) % images.length)}
                        className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full glass flex items-center justify-center hover:bg-white/30 transition-colors">
                        <ChevronLeft className="w-5 h-5 text-white" />
                      </button>
                      <button onClick={() => setImgIdx(i => (i + 1) % images.length)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full glass flex items-center justify-center hover:bg-white/30 transition-colors">
                        <ChevronRight className="w-5 h-5 text-white" />
                      </button>
                      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
                        {images.map((_, i) => (
                          <button key={i} onClick={() => setImgIdx(i)}
                            className={`w-2 h-2 rounded-full transition-all ${i === imgIdx ? "bg-white w-6" : "bg-white/50"}`} />
                        ))}
                      </div>
                    </>
                  )}
                </>
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-blue-900 to-violet-900 flex items-center justify-center">
                  <span className="text-6xl opacity-30">🏠</span>
                </div>
              )}

              {/* Actions */}
              <div className="absolute top-4 right-4 flex gap-2">
                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                  onClick={() => setSaved(!saved)}
                  className="w-10 h-10 rounded-full glass flex items-center justify-center">
                  <Heart className={`w-5 h-5 transition-colors ${saved ? "fill-red-500 text-red-500" : "text-white"}`} />
                </motion.button>
                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                  className="w-10 h-10 rounded-full glass flex items-center justify-center">
                  <Share2 className="w-5 h-5 text-white" />
                </motion.button>
              </div>
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {images.map((img, i) => (
                  <button key={i} onClick={() => setImgIdx(i)}
                    className={`relative flex-shrink-0 w-20 h-16 rounded-xl overflow-hidden border-2 transition-all ${
                      i === imgIdx ? "border-primary" : "border-transparent opacity-60 hover:opacity-100"
                    }`}>
                    <Image src={img} alt="" fill className="object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Header */}
            <div>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-black text-foreground">{property.title}</h1>
                  <div className="flex items-center gap-2 mt-2 text-muted-foreground">
                    <MapPin className="w-4 h-4" />
                    <span className="text-sm">{property.address}, {property.city}, {property.state} {property.zipCode}</span>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-2xl font-black text-primary">{formatPrice(property.price, property.priceType)}</p>
                  <span className={`text-xs px-2 py-1 rounded-lg font-semibold ${
                    property.priceType === "RENT" ? "bg-emerald-500/10 text-emerald-500" : "bg-blue-500/10 text-blue-500"
                  }`}>
                    {property.priceType === "RENT" ? "For Rent" : "For Sale"}
                  </span>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
                {[
                  { icon: Bed, label: "Bedrooms", value: property.bedrooms },
                  { icon: Bath, label: "Bathrooms", value: property.bathrooms },
                  { icon: Maximize2, label: "Area", value: formatArea(property.area) },
                  { icon: Car, label: "Parking", value: property.parkingSpots },
                ].map((s) => (
                  <div key={s.label} className="glass-card rounded-xl p-4 text-center">
                    <s.icon className="w-5 h-5 text-primary mx-auto mb-2" />
                    <p className="font-bold text-foreground">{s.value}</p>
                    <p className="text-xs text-muted-foreground">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Description */}
            <div className="glass-card rounded-2xl p-6">
              <h2 className="font-bold text-lg mb-3">About this property</h2>
              <p className="text-muted-foreground leading-relaxed">{property.description}</p>
              {property.yearBuilt && (
                <div className="flex items-center gap-2 mt-4 text-sm text-muted-foreground">
                  <Calendar className="w-4 h-4" />
                  Built in {property.yearBuilt}
                </div>
              )}
            </div>

            {/* Features */}
            {property.features.length > 0 && (
              <div className="glass-card rounded-2xl p-6">
                <h2 className="font-bold text-lg mb-4">Features & Amenities</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {property.features.map((f) => (
                    <div key={f} className="flex items-center gap-2 text-sm">
                      <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Check className="w-3 h-3 text-primary" />
                      </div>
                      {f}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right — agent card + inquiry */}
          <div className="space-y-6">
            {/* Agent */}
            <div className="glass-card rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white text-xl font-bold flex-shrink-0">
                  {property.seller?.name?.[0]?.toUpperCase() || "A"}
                </div>
                <div>
                  <p className="font-bold">{property.seller?.name || "Agent"}</p>
                  <div className="flex items-center gap-1 mt-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
                    ))}
                    <span className="text-xs text-muted-foreground ml-1">(24 reviews)</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 mb-4">
                {property.seller?.phone && (
                  <a href={`tel:${property.seller.phone}`}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border hover:bg-muted transition-colors text-sm">
                    <Phone className="w-4 h-4 text-primary" />
                    {property.seller.phone}
                  </a>
                )}
                <a href={`mailto:${property.seller?.email}`}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border hover:bg-muted transition-colors text-sm">
                  <Mail className="w-4 h-4 text-primary" />
                  Send Email
                </a>
              </div>
            </div>

            {/* Inquiry form */}
            <div className="glass-card rounded-2xl p-6">
              <h3 className="font-bold mb-4">Send Inquiry</h3>
              {sent ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-6"
                >
                  <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto mb-3">
                    <Check className="w-6 h-6 text-emerald-500" />
                  </div>
                  <p className="font-semibold">Message sent!</p>
                  <p className="text-sm text-muted-foreground mt-1">The agent will contact you soon.</p>
                </motion.div>
              ) : (
                <form onSubmit={handleInquiry} className="space-y-3">
                  <input
                    value={inquiry.name}
                    onChange={(e) => setInquiry({ ...inquiry, name: e.target.value })}
                    placeholder="Your name"
                    required
                    className="w-full px-4 py-2.5 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/50"
                  />
                  <input
                    value={inquiry.email}
                    onChange={(e) => setInquiry({ ...inquiry, email: e.target.value })}
                    type="email"
                    placeholder="Your email"
                    required
                    className="w-full px-4 py-2.5 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/50"
                  />
                  <textarea
                    value={inquiry.message}
                    onChange={(e) => setInquiry({ ...inquiry, message: e.target.value })}
                    placeholder={`I'm interested in ${property.title}...`}
                    rows={4}
                    required
                    className="w-full px-4 py-2.5 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/50 resize-none"
                  />
                  <Button type="submit" className="w-full">Send Message</Button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
