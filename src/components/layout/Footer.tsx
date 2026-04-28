"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { Building2, Mail, Phone, MapPin, Globe, ExternalLink, Share2 } from "lucide-react";

export function Footer() {
  return (
    <footer className="relative border-t border-border/50 bg-card/50 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center">
                <Building2 className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-lg">
                <span className="gradient-text">Estate</span>X
              </span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed mb-6">
              Find your dream property with our cutting-edge real estate platform. Buy, sell, or rent — we make it seamless.
            </p>
            <div className="flex gap-3">
              {[Globe, ExternalLink, Share2].map((Icon, i) => (
                <motion.a key={i} whileHover={{ scale: 1.1, y: -2 }} href="#"
                  className="w-9 h-9 rounded-xl glass flex items-center justify-center text-muted-foreground hover:text-primary transition-colors">
                  <Icon className="w-4 h-4" />
                </motion.a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-sm mb-4">Properties</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {["Houses for Sale", "Apartments", "Rentals", "Commercial", "New Listings", "Featured"].map((item) => (
                <li key={item}>
                  <Link href="/properties" className="hover:text-primary transition-colors">{item}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-sm mb-4">Platform</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {["For Buyers", "For Sellers", "For Agents", "Pricing", "About Us", "Blog"].map((item) => (
                <li key={item}>
                  <Link href="#" className="hover:text-primary transition-colors">{item}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-sm mb-4">Contact</h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-primary flex-shrink-0" />
                hello@estatex.com
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-primary flex-shrink-0" />
                +1 (555) 000-0000
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                123 Property Lane, New York, NY 10001
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-border/50 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <p>© 2026 EstateX. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="#" className="hover:text-primary transition-colors">Privacy Policy</Link>
            <Link href="#" className="hover:text-primary transition-colors">Terms of Service</Link>
            <Link href="#" className="hover:text-primary transition-colors">Cookies</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
