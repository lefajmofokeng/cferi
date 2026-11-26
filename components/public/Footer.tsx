"use client";

import { useState } from "react";
import Link from "next/link";

const columns = [
  {
    heading: "Programs",
    links: [
      { href: "/business-incubation-programme", label: "Business Incubation Programme" },
      { href: "/entrepreneurship-training", label: "Entrepreneurship Training" },
      { href: "/mentorship-programme", label: "Mentorship Programme" },
      { href: "/admin-compliance-support", label: "Admin & Compliance Support" },
    ],
  },
  {
    heading: "Discover",
    links: [
      { href: "/about", label: "About Us" },
      { href: "/roadmap", label: "Roadmap" },
      { href: "/council-management", label: "Council & Management" },
      { href: "/corporate-office", label: "Office" },
      { href: "/awards-achievements", label: "Awards & Achievements" },
      { href: "/community-projects", label: "Community Projects" },
      { href: "/work-integrated-learning-partners", label: "Work-Integrated Learning Partners" },
      { href: "/jobs", label: "Job Opportunities" },
      { href: "/governance", label: "Governance" },
    ],
  },
  {
    heading: "Resources",
    links: [
      { href: "/contact", label: "Contact Us" },
      { href: "/learn", label: "Learn" },
      { href: "/case-studies", label: "Case Studies" },
      { href: "/research-papers", label: "Research Papers" },
      { href: "/faqs", label: "FAQs" },
      { href: "/glossary", label: "Glossary" },
      { href: "/application-guide", label: "Application Guide" },
    ],
  },
  {
    heading: "Market & Funding",
    links: [
      { href: "/national-grant-structure", label: "National Grant Structure" },
      { href: "/corporate-procurement-connections", label: "Corporate Procurement Connections" },
      { href: "/tenders-public-sector-panels", label: "Tenders & Public Sector Panels" },
      { href: "/exhibitions-commercial-trades", label: "Exhibitions & Commercial Trades" },
    ],
  },
  {
    heading: "Keeping Up With Us",
    links: [
      { href: "/news", label: "News" },
      { href: "/events", label: "Events" },
      { href: "/announcements", label: "Announcements" },
      { href: "https://facebook.com/malutiincubation", label: "On Facebook" },
      { href: "/gallery", label: "Gallery" },
    ],
  },
];

export default function Footer() {
  const [openSection, setOpenSection] = useState<string | null>(null);

  const toggleAccordion = (heading: string) => {
    setOpenSection(openSection === heading ? null : heading);
  };

  return (
    <footer className="bg-black text-slate-300 border-t border-slate-800">
      <div className="mx-auto max-w-7xl px-6 py-16">
        

        {/* Navigation Link Columns / Mobile Accordions */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-8 py-12 border-b border-slate-800">
          {columns.map((column) => {
            const isOpen = openSection === column.heading;
            return (
              <div key={column.heading} className="border-b border-slate-800 md:border-none pb-4 md:pb-0">
                {/* Desktop Header */}
                <h4 className="hidden md:block text-xs tracking-wider text-slate-400 font-sm mb-4">
                  {column.heading}
                </h4>

                {/* Mobile Accordion Trigger */}
                <button
                  onClick={() => toggleAccordion(column.heading)}
                  className="md:hidden w-full flex items-center justify-between py-2 text-left text-white font-medium focus:outline-none"
                  aria-expanded={isOpen}
                >
                  <span className="text-sm uppercase tracking-wider text-slate-300 font-semibold">
                    {column.heading}
                  </span>
                  <svg
                    className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                      isOpen ? "transform rotate-180" : ""
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {/* Link Items (Always visible on Desktop, collapsible on Mobile) */}
                <ul
                  className={`space-y-2.5 mt-3 md:mt-0 ${
                    isOpen ? "block" : "hidden md:block"
                  }`}
                >
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-lg text-white hover:text-white transition-colors block py-0.5"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {/* Bottom Legal & Copyright Bar */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-6 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Maluti TVET College, Center for Entrepreneurship & Rapid Incubation. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link href="/privacy-policy" className="hover:text-slate-300 transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms-of-service" className="hover:text-slate-300 transition-colors">
              Terms of Service
            </Link>
            <Link href="/cookie-policy" className="hover:text-slate-300 transition-colors">
              Cookie Policy
            </Link>
            <Link href="/help-center" className="hover:text-slate-300 transition-colors">
              Help Center
            </Link>
            <Link href="/press-enquiries" className="hover:text-slate-300 transition-colors">
              Press Enquiries
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}