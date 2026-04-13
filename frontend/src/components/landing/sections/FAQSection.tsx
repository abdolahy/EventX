"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

const faqs = [
  {
    question: "What is included in my ticket?",
    answer: "All tickets include full conference access to keynotes, sessions, and workshops. You'll also get access to our networking app, meals during the event, and a digital attendee kit. VIP and Premium tiers include additional perks like priority seating, exclusive events, and speaker meet-and-greets.",
  },
  {
    question: "Can I get a refund if I can't attend?",
    answer: "Yes, we offer full refunds up to 30 days before the event. Within 30 days, tickets are transferable but non-refundable. Please contact our support team to process any transfers.",
  },
  {
    question: "Will sessions be recorded?",
    answer: "VIP and Premium ticket holders get access to recorded sessions within 48 hours of the event. General admission tickets do not include recording access, but you can upgrade your ticket at any time.",
  },
  {
    question: "Is there a dress code?",
    answer: "Eventix events vary in dress code. Most tech conferences are business casual, while creative workshops are more relaxed. Check the specific event details for dress code recommendations.",
  },
  {
    question: "Are there group discounts?",
    answer: "Many Eventix events offer group discounts. Teams of 5+ often receive 15-25% off. Check individual event pages for specific group pricing or contact the event organizer directly.",
  },
  {
    question: "What COVID-19 precautions are in place?",
    answer: "We follow all local health guidelines. The venue has enhanced ventilation, hand sanitizing stations throughout, and we encourage attendees to stay home if feeling unwell. We'll provide updates closer to the event date.",
  },
];

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="py-24 relative">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4 tracking-tight">
            Frequently Asked <span className="gradient-text">Questions</span>
          </h2>
          <p className="text-lg text-white/60">
            Everything you need to know about Eventix
          </p>
        </div>

        {/* FAQ Accordion */}
        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="rounded-2xl glass-card overflow-hidden"
            >
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="w-full flex items-center justify-between p-6 text-left"
              >
                <span className="text-white font-medium pr-8">{faq.question}</span>
                <ChevronDown
                  className={`h-5 w-5 text-white/60 shrink-0 transition-transform ${
                    openIndex === index ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openIndex === index && (
                <div className="px-6 pb-6">
                  <p className="text-white/60 leading-relaxed">{faq.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
