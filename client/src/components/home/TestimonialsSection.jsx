import React from 'react';
import { Star, Quote, CheckCircle2, ThumbsUp } from 'lucide-react';

export default function TestimonialsSection() {
  const reviews = [
    {
      id: "rev-1",
      name: "Dr. Rachel Sterling",
      role: "Chief of Neurology",
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80",
      rating: 5,
      title: "Saved $1,200 on an unnecessary MacBook replacement!",
      comment: "The official store told me my logic board was fried and quoted $1,400 for a whole unit swap. FIXMATE's AI diagnosis immediately identified a damaged backlight fuse, and David fixed it in 24 hours for $160. Stunning transparency.",
      device: "MacBook Pro 14-inch (M1 Pro)",
      technician: "David Chen",
      date: "Nov 2026"
    },
    {
      id: "rev-2",
      name: "Carlos Mendez",
      role: "Restaurant Owner",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
      rating: 5,
      title: "Emergency refrigerator repair on a busy weekend",
      comment: "Our commercial prep fridge stopped cooling right before Saturday dinner rush. Tariq was booked through FIXMATE and arrived within 45 minutes. Diagnosed a faulty starter relay and got it cooling immediately with zero food loss.",
      device: "Commercial Inverter Refrigerator",
      technician: "Tariq Mansour",
      date: "Nov 2026"
    },
    {
      id: "rev-3",
      name: "Priya Nair",
      role: "Architectural Designer",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
      rating: 5,
      title: "The Digital Repair Passport is pure genius",
      comment: "I love having an immutable, clear record of all maintenance on my electronics. When I recently upgraded my phone, I sold it for 25% higher resale value because I showed the buyer its full FIXMATE repair passport with original OLED verification.",
      device: "iPhone 13 Pro & Samsung Neo QLED",
      technician: "Arjun Patel & Marcus Vance",
      date: "Nov 2026"
    }
  ];

  return (
    <section className="py-16 lg:py-24 bg-[#0D1524] border-t border-[#243B60]/60 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/30 text-xs font-semibold text-teal-300 mb-3">
            <ThumbsUp className="w-3.5 h-3.5 text-teal-400" />
            <span>Real Experiences</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-heading font-bold text-white tracking-tight">
            Loved by Device Owners & Pros
          </h2>
          <p className="text-slate-400 text-sm sm:text-base mt-3">
            Over 14,000 satisfied customers have saved money and prolonged their hardware lifespan.
          </p>
        </div>

        {/* 3 Review Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="rounded-2xl bg-[#16243C] border border-[#243B60] p-6 hover:border-[#1769E0]/60 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                {/* Rating stars & Quote Icon */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-1 text-amber-400">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <Quote className="w-6 h-6 text-[#1769E0]/30" />
                </div>

                <h3 className="text-base font-bold text-white mb-2 leading-snug">
                  "{rev.title}"
                </h3>

                <p className="text-xs text-slate-300 leading-relaxed italic">
                  "{rev.comment}"
                </p>
              </div>

              {/* Author & Device info */}
              <div className="pt-6 mt-6 border-t border-[#243B60]/60">
                <div className="flex items-center gap-3">
                  <img
                    src={rev.avatar}
                    alt={rev.name}
                    className="w-10 h-10 rounded-full object-cover border border-[#1769E0]"
                  />
                  <div>
                    <div className="text-xs font-bold text-white flex items-center gap-1">
                      <span>{rev.name}</span>
                      <CheckCircle2 className="w-3.5 h-3.5 text-teal-400" />
                    </div>
                    <div className="text-[11px] text-slate-400">{rev.role}</div>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400 bg-[#101B2D] px-2.5 py-1.5 rounded-lg border border-[#243B60]/50">
                  <span className="truncate">Device: <strong className="text-slate-300">{rev.device}</strong></span>
                  <span className="text-teal-400 shrink-0 font-medium">Verified Fix</span>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
