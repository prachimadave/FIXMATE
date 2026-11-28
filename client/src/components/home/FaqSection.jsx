import React, { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp, Sparkles, MessageCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function FaqSection() {
  const { setCurrentView } = useApp();
  const [openIndex, setOpenIndex] = useState(0);

  const faqs = [
    {
      q: "How does FIXMATE's AI Repair Diagnosis work?",
      a: "Our AI engine combines neural computer vision and thousands of verified failure-mode datasets across electronics and appliances. When you describe the symptom or upload a photo of the cracked screen or fault code, FIXMATE isolates the top probable root causes, delivers critical safety instructions (like handling swollen batteries or high-voltage capacitors), and provides realistic indicative price ranges before you spend a dime."
    },
    {
      q: "Are the repair cost estimates guaranteed?",
      a: "No. FIXMATE's estimates are strictly indicative market bands based on historical verified repair pricing. Because physical disassembly can occasionally reveal concealed secondary damage (e.g. latent liquid corrosion beneath a fractured OLED panel), the exact quote is always confirmed transparently by your technician prior to authorizing any repair."
    },
    {
      q: "How are technicians verified on FIXMATE?",
      a: "Every technician on FIXMATE undergoes multi-point credential audits, criminal background checks, and certifications verification (such as Apple ACMT, EPA 608 for refrigerants, NATE, and CompTIA). Only technicians who maintain an average customer rating of 4.7+ and provide written warranties are approved."
    },
    {
      q: "What is the Digital Repair Passport?",
      a: "The Digital Repair Passport is a verifiable digital health ledger for your devices. It stores health scores, diagnostic history, parts replacement logs, serial numbers, and technician signatures. It significantly elevates resale value and proves authentic maintenance when honoring manufacturer or third-party warranties."
    },
    {
      q: "What if a technician is unable to fix my device?",
      a: "FIXMATE operates under a transparent 'Diagnostic Guarantee'. If a technician determines your device is beyond economical repair or unfixable, you only pay the modest base inspection fee. Furthermore, all repair payments are held in our Escrow Shield and are never released to a technician until you verify the repair is functional."
    },
    {
      q: "Is it safe to attempt repairs myself based on AI recommendations?",
      a: "FIXMATE strictly prioritizes safety. We clearly separate safe user checks (such as clearing lint from charging ports with non-conductive picks or checking circuit breakers) from hazardous procedures (like soldering lithium batteries, microwave magnetrons, or high-voltage AC units) which are strictly flagged as requiring certified technicians."
    }
  ];

  return (
    <section className="py-16 lg:py-24 bg-[#101B2D] relative">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1769E0]/10 border border-[#1769E0]/30 text-xs font-semibold text-[#1769E0] mb-3">
            <HelpCircle className="w-3.5 h-3.5 text-teal-400" />
            <span>Got Questions?</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-heading font-bold text-white tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-slate-400 text-sm sm:text-base mt-3">
            Everything you need to know about AI diagnosis, verified technicians, and price transparency.
          </p>
        </div>

        {/* Accordions */}
        <div className="space-y-3.5">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={index}
                className="rounded-2xl bg-[#16243C] border border-[#243B60] overflow-hidden transition-all duration-200"
              >
                <button
                  onClick={() => setOpenIndex(isOpen ? -1 : index)}
                  className="w-full text-left px-6 py-4.5 flex items-center justify-between gap-4 text-white hover:text-teal-300 transition-colors"
                >
                  <span className="font-semibold text-sm sm:text-base leading-snug">
                    {faq.q}
                  </span>
                  <div className="w-8 h-8 rounded-full bg-[#101B2D] border border-[#243B60] flex items-center justify-center shrink-0 text-slate-400">
                    {isOpen ? <ChevronUp className="w-4 h-4 text-teal-400" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </button>

                {isOpen && (
                  <div className="px-6 pb-5 pt-1 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-[#243B60]/40 bg-[#121E32]/40 animate-in fade-in duration-200">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Still have questions banner */}
        <div className="mt-12 p-6 rounded-2xl bg-[#16243C]/80 border border-[#243B60] flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-500/20 flex items-center justify-center shrink-0">
              <MessageCircle className="w-5 h-5 text-teal-400" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Have a unique hardware question?</h4>
              <p className="text-xs text-slate-400">Our AI diagnosis assistant is available 24/7 at no charge.</p>
            </div>
          </div>

          <button
            onClick={() => {
              setCurrentView('diagnosis');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="px-5 py-2.5 rounded-xl bg-[#1769E0] hover:bg-[#1255B8] text-white text-xs font-semibold shadow-md shadow-[#1769E0]/25 transition-all shrink-0"
          >
            Ask AI Assistant
          </button>
        </div>

      </div>
    </section>
  );
}
