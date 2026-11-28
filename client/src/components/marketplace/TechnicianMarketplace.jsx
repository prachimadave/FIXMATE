import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { technicianMatchesCategory } from '../../services/api';
import {
  Search,
  Filter,
  Star,
  MapPin,
  Clock,
  ShieldCheck,
  BadgeCheck,
  CalendarCheck,
  UserCheck,
  DollarSign,
  SlidersHorizontal,
  X,
  Award
} from 'lucide-react';

export default function TechnicianMarketplace() {
  const {
    technicians,
    categories,
    openBookingForTechnician,
    openTechnicianProfile
  } = useApp();

  // Filter states
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedLocation, setSelectedLocation] = useState('all');
  const [minRating, setMinRating] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('rating'); // rating, experience, name

  // Distinct locations from technicians
  const locations = useMemo(() => {
    const set = new Set();
    technicians.forEach(t => {
      if (t.serviceLocation) {
        const parts = t.serviceLocation.split(',');
        parts.forEach(p => set.add(p.trim()));
      }
    });
    return Array.from(set);
  }, [technicians]);

  // Filtered and sorted technicians
  const filteredTechs = useMemo(() => {
    return technicians.filter(tech => {
      // Strict Category filter (Requirements 1-6)
      if (selectedCategory !== 'all') {
        if (!technicianMatchesCategory(tech, selectedCategory)) return false;
      }

      // Location filter
      if (selectedLocation !== 'all') {
        if (!tech.serviceLocation.toLowerCase().includes(selectedLocation.toLowerCase())) return false;
      }

      // Rating filter
      if (minRating !== 'all') {
        if (tech.rating < parseFloat(minRating)) return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = tech.name.toLowerCase().includes(q);
        const matchesSpec = tech.specialization.toLowerCase().includes(q);
        const matchesBio = tech.bio?.toLowerCase().includes(q);
        if (!matchesName && !matchesSpec && !matchesBio) return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'experience') {
        const expA = parseInt(a.experience) || 0;
        const expB = parseInt(b.experience) || 0;
        return expB - expA;
      }
      return a.name.localeCompare(b.name);
    });
  }, [technicians, selectedCategory, selectedLocation, minRating, searchQuery, sortBy]);

  const clearFilters = () => {
    setSelectedCategory('all');
    setSelectedLocation('all');
    setMinRating('all');
    setSearchQuery('');
    setSortBy('rating');
  };

  const hasActiveFilters = selectedCategory !== 'all' || selectedLocation !== 'all' || minRating !== 'all' || searchQuery;

  return (
    <div className="py-10 lg:py-16 bg-[#101B2D] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Marketplace Header */}
        <div className="mb-10 text-center sm:text-left flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/30 text-xs font-semibold text-teal-300 mb-3">
              <UserCheck className="w-3.5 h-3.5 text-teal-400" />
              <span>Verified Pro Network</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-heading font-extrabold text-white tracking-tight">
              Technician Marketplace
            </h1>
            <p className="text-slate-400 text-sm sm:text-base mt-2 max-w-2xl">
              Connect with audited, certified repair specialists. Every job is covered by our written warranty and the FIXMATE Escrow Shield.
            </p>
          </div>

          <div className="text-xs text-slate-400 bg-[#16243C] px-3.5 py-2 rounded-xl border border-[#243B60] self-start md:self-auto">
            Showing <strong className="text-white">{filteredTechs.length}</strong> of {technicians.length} specialists
          </div>
        </div>

        {/* Filter Controls Bar */}
        <div className="rounded-2xl bg-[#16243C] border border-[#243B60] p-4 sm:p-5 mb-8 shadow-xl space-y-4">
          
          {/* Top Row: Search input and sort */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by technician name, specialization (e.g. Apple, Micro-soldering, HVAC)..."
                className="w-full pl-10 pr-4 py-2.5 bg-[#101B2D] border border-[#243B60] rounded-xl text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#1769E0]"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Sort selector */}
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs text-slate-400 hidden sm:inline">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort technicians"
                className="bg-[#101B2D] border border-[#243B60] rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#1769E0]"
              >
                <option value="rating">Highest Rated</option>
                <option value="experience">Most Experienced</option>
                <option value="name">Technician Name (A-Z)</option>
              </select>
            </div>
          </div>

          {/* Filter Pills Row */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#243B60]/50 text-xs">
            <span className="text-slate-400 font-semibold flex items-center gap-1 mr-1">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filter:</span>
            </span>

            {/* Category filter pills */}
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                selectedCategory === 'all'
                  ? 'bg-[#1769E0] text-white shadow-sm'
                  : 'bg-[#101B2D] text-slate-300 hover:text-white hover:bg-[#1D2F4E]'
              }`}
            >
              All Categories
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedCategory(c.id)}
                className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                  selectedCategory === c.id
                    ? 'bg-[#1769E0] text-white shadow-sm'
                    : 'bg-[#101B2D] text-slate-300 hover:text-white hover:bg-[#1D2F4E]'
                }`}
              >
                {c.name}
              </button>
            ))}

            {/* Rating Filter Dropdown */}
            <div className="ml-auto flex items-center gap-2">
              <select
                value={minRating}
                onChange={(e) => setMinRating(e.target.value)}
                aria-label="Minimum rating"
                className="bg-[#101B2D] border border-[#243B60] rounded-lg px-2.5 py-1 text-xs text-slate-300 focus:outline-none focus:border-[#1769E0]"
              >
                <option value="all">Any Rating</option>
                <option value="4.8">★ 4.8 & Above</option>
                <option value="4.9">★ 4.9 & Above</option>
                <option value="4.95">★ 4.95 (Top Tier)</option>
              </select>

              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="px-2.5 py-1 rounded-lg text-rose-400 hover:bg-rose-500/10 text-xs font-semibold flex items-center gap-1 transition-colors"
                >
                  <X className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>

        </div>

        {/* Empty State */}
        {filteredTechs.length === 0 && (
          <div className="rounded-3xl bg-[#16243C] border border-[#243B60] p-12 text-center my-8">
            <div className="w-16 h-16 rounded-2xl bg-[#101B2D] border border-[#243B60] flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-slate-500" />
            </div>
            <h3 className="text-lg font-bold text-white mb-1">No matching technician available</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto mb-6">
              No certified technician found matching the selected category and filters.
            </p>
            <button
              onClick={clearFilters}
              className="px-4 py-2 rounded-xl bg-[#1769E0] text-white text-xs font-semibold"
            >
              Clear All Filters
            </button>
          </div>
        )}

        {/* Technician Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTechs.map((tech) => (
            <div
              key={tech.id}
              className="rounded-2xl bg-[#16243C] border border-[#243B60] p-6 hover:border-[#1769E0]/60 transition-all duration-300 hover:shadow-xl hover:shadow-[#1769E0]/10 hover:-translate-y-1 flex flex-col justify-between"
            >
              <div>
                {/* Avatar & Header */}
                <div className="flex items-start gap-4 mb-4">
                  <div className="relative">
                    <img
                      src={tech.avatar}
                      alt={tech.name}
                      className="w-16 h-16 rounded-2xl object-cover border-2 border-[#1769E0]/50 shadow-md"
                    />
                    {tech.verified && (
                      <span className="absolute -bottom-1 -right-1 bg-teal-500 text-white p-0.5 rounded-full border-2 border-[#16243C]" title="Verified by FIXMATE">
                        <BadgeCheck className="w-4 h-4" />
                      </span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h3 className="text-base font-bold text-white truncate">{tech.name}</h3>
                      {tech.badge && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#1769E0]/20 text-[#1769E0] border border-[#1769E0]/30 shrink-0">
                          {tech.badge}
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-teal-400 font-medium mt-0.5 line-clamp-1">
                      {tech.specialization}
                    </p>

                    {/* Ratings & Experience */}
                    <div className="flex items-center gap-3 mt-2 text-xs">
                      <div className="flex items-center gap-1 text-amber-400 font-bold">
                        <Star className="w-3.5 h-3.5 fill-amber-400" />
                        <span>{tech.rating}</span>
                        <span className="text-slate-400 font-normal">({tech.reviewCount})</span>
                      </div>
                      <span className="text-slate-500">·</span>
                      <span className="text-slate-300 font-medium">{tech.experience} Exp</span>
                    </div>
                  </div>
                </div>

                {/* Service Location */}
                <div className="flex items-center gap-2 text-xs text-slate-300 mb-2">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{tech.serviceLocation}</span>
                </div>

                {/* Availability Badge */}
                <div className="flex items-center gap-2 text-xs text-teal-400 mb-4 bg-teal-500/10 px-2.5 py-1.5 rounded-lg border border-teal-500/20">
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate font-medium">{tech.availability}</span>
                </div>

                {/* Fee & Warranty Info Box */}
                <div className="text-xs text-slate-400 bg-[#101B2D] p-3 rounded-xl border border-[#243B60]/60 mb-5 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-bold text-slate-500">Indicative Rate:</span>
                    <span className="text-slate-200 font-medium font-mono">{tech.indicativeFee}</span>
                  </div>
                  {tech.warrantyPeriod && (
                    <div className="flex items-center justify-between text-[11px] text-teal-300">
                      <span className="text-slate-500">Warranty:</span>
                      <span>{tech.warrantyPeriod}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-2">
                <button
                  onClick={() => openTechnicianProfile(tech)}
                  className="flex-1 py-2.5 rounded-xl bg-[#101B2D] hover:bg-[#1D2F4E] border border-[#243B60] text-slate-200 text-xs font-semibold transition-colors"
                >
                  View Profile
                </button>
                <button
                  onClick={() => openBookingForTechnician(tech)}
                  className="flex-1 py-2.5 rounded-xl bg-[#1769E0] hover:bg-[#1255B8] text-white text-xs font-semibold shadow-md shadow-[#1769E0]/25 transition-colors flex items-center justify-center gap-1.5"
                >
                  <CalendarCheck className="w-3.5 h-3.5 text-teal-300" />
                  <span>Book Now</span>
                </button>
              </div>

            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
