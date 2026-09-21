"use client";

import Link from "next/link";
import Image from "next/image";
import { ExternalLink } from "lucide-react";


const DASHBOARDS = [
  {
    id: "first-timer",
    name: "First Timer Dashboard",
    description: "Manage new guests, track follow-ups, and visitor assimilation.",
    url: "https://join.hgbcinfluencers.org/signin",
    isExternal: true,
  },
  {
    id: "membership",
    name: "Membership Dashboard",
    description: "Church member directory, family records, and cell groups.",
    url: "https://iamhgbc.hgbcinfluencers.org/admin",
    isExternal: true,
  },
  {
    id: "photizo",
    name: "Photizo Dashboard",
    description: "Photizo ministry activities, programs, and team portal.",
    url: "https://photizo.hgbcinfluencers.org/dashboard",
    isExternal: true,
  },
  {
    id: "bisum",
    name: "Bisum Dashboard",
    description: "Leadership academy, discipleship tracks, and cohort progress.",
    url: "https://bisum.hgbcinfluencers.org/admin/",
    isExternal: true,
  },
  {
    id: "sermon",
    name: "Sermon Dashboard",
    description: "Audio & video sermon archives, series management, and media.",
    url: "/login",
    isExternal: true,
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between">
      {/* Header */}
      <header className="w-full border-b border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Image
              src="https://res.cloudinary.com/yttbshx3/image/upload/v1782975092/icon_logo_kajuv5.png"
              alt="HGBC Logo"
              width={36}
              height={36}
              className="object-contain"
              priority
            />
          </div>

          {/* Main Website button */}
          <a
            href="https://hgbcinfluencers.org"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 bg-brand-orange-600 text-white rounded-lg hover:bg-brand-orange-700 transition-colors"
          >
            Visit Main Website
          </a>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 w-full my-auto">
        {/* Title & Subtitle */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <h1 className="text-2xl sm:text-4xl font-bold text-slate-900 tracking-tight">
            Church Management Portals
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-600">
            Select a dashboard below to access the login page for your department.
          </p>
        </div>

        {/* Dashboard Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {DASHBOARDS.map((dash) => {
            const isLocal = !dash.isExternal;

            return (
              <div
                key={dash.id}
                className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow"
              >
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    {dash.name}
                  </h2>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    {dash.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100">
                  {isLocal ? (
                    <Link
                      href={dash.url}
                      className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-brand-orange-600 hover:bg-brand-orange-700 transition-colors flex items-center justify-center space-x-2"
                    >
                      <span>Open Dashboard</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  ) : (
                    <a
                      href={dash.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-brand-orange-600 hover:bg-brand-orange-700 transition-colors flex items-center justify-center space-x-2"
                    >
                      <span>Open Dashboard</span>
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-slate-200 bg-white py-6 mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs text-slate-500">
          <p>&copy; {new Date().getFullYear()} HGBC Influencers. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
