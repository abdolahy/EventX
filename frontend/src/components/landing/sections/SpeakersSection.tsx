"use client";

const speakers = [
  {
    name: "Sarah Chen",
    title: "VP of Engineering",
    company: "OpenAI",
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&h=300&fit=crop",
  },
  {
    name: "Marcus Johnson",
    title: "CEO & Founder",
    company: "TechFlow",
    image: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=300&h=300&fit=crop",
  },
  {
    name: "Emily Rodriguez",
    title: "Head of AI Research",
    company: "Google DeepMind",
    image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=300&h=300&fit=crop",
  },
  {
    name: "David Kim",
    title: "CTO",
    company: "Stripe",
    image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300&h=300&fit=crop",
  },
  {
    name: "Lisa Park",
    title: "Product Director",
    company: "Microsoft",
    image: "https://images.unsplash.com/photo-1598550874175-4d0ef436c909?w=300&h=300&fit=crop",
  },
  {
    name: "James Wilson",
    title: "Founding Engineer",
    company: "Anthropic",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop",
  },
];

export function SpeakersSection() {
  return (
    <section id="speakers" className="py-24 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4 tracking-tight">
            World-Class <span className="gradient-text">Speakers</span>
          </h2>
          <p className="text-lg text-white/60 max-w-2xl mx-auto">
            Learn from industry leaders shaping the future of technology
          </p>
        </div>

        {/* Speakers Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {speakers.map((speaker, index) => (
            <div
              key={index}
              className="group text-center"
            >
              {/* Avatar */}
              <div className="relative mx-auto mb-4 w-28 h-28 md:w-32 md:h-32">
                <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#FFD700] to-[#FF6B35] p-[2px] group-hover:scale-105 transition-transform">
                  <div className="w-full h-full rounded-full overflow-hidden bg-[#0A0F1C]">
                    <img
                      src={speaker.image}
                      alt={speaker.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>

              {/* Info */}
              <h3 className="text-white font-semibold mb-1">{speaker.name}</h3>
              <p className="text-white/60 text-sm">{speaker.title}</p>
              <p className="text-[#FFD700] text-sm font-medium">{speaker.company}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
