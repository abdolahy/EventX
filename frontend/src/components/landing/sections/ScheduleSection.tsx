"use client";

import { useState } from "react";
import { Clock, User } from "lucide-react";

const scheduleData = {
  day1: [
    { time: "09:00", title: "Opening Keynote", speaker: "Sarah Chen", type: "Keynote" },
    { time: "10:30", title: "The Future of AI", speaker: "Marcus Johnson", type: "Talk" },
    { time: "12:00", title: "Networking Lunch", speaker: "", type: "Break" },
    { time: "14:00", title: "Building with LLMs", speaker: "Emily Rodriguez", type: "Workshop" },
    { time: "16:00", title: "Startup Pitch Competition", speaker: "Panel", type: "Event" },
  ],
  day2: [
    { time: "09:00", title: "Developer Experience", speaker: "David Kim", type: "Talk" },
    { time: "10:30", title: "Scaling Systems", speaker: "Lisa Park", type: "Workshop" },
    { time: "12:00", title: "Lunch & Networking", speaker: "", type: "Break" },
    { time: "14:00", title: "Product Strategy", speaker: "James Wilson", type: "Talk" },
    { time: "16:30", title: "Panel: AI Ethics", speaker: "Various", type: "Panel" },
  ],
  day3: [
    { time: "09:00", title: "Future of Computing", speaker: "Keynote", type: "Keynote" },
    { time: "11:00", title: "Hands-on Lab", speaker: "Workshop", type: "Workshop" },
    { time: "13:00", title: "Closing Lunch", speaker: "", type: "Break" },
    { time: "15:00", title: "Awards Ceremony", speaker: "Eventix Team", type: "Event" },
  ],
};

const days = [
  { id: "day1", label: "Day 1", date: "Mar 15" },
  { id: "day2", label: "Day 2", date: "Mar 16" },
  { id: "day3", label: "Day 3", date: "Mar 17" },
];

export function ScheduleSection() {
  const [activeDay, setActiveDay] = useState("day1");

  return (
    <section id="schedule" className="py-24 relative">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4 tracking-tight">
            Event <span className="gradient-text">Schedule</span>
          </h2>
          <p className="text-lg text-white/60">
            Three days of inspiration, learning, and networking
          </p>
        </div>

        {/* Day Tabs */}
        <div className="flex justify-center gap-2 mb-12">
          {days.map((day) => (
            <button
              key={day.id}
              onClick={() => setActiveDay(day.id)}
              className={`px-6 py-3 rounded-full font-medium transition-all ${
                activeDay === day.id
                  ? "bg-gradient-to-r from-[#FFD700] to-[#FF6B35] text-[#0A0F1C]"
                  : "bg-white/5 text-white/60 hover:bg-white/10"
              }`}
            >
              <span className="block text-sm">{day.label}</span>
              <span className="block text-xs opacity-80">{day.date}</span>
            </button>
          ))}
        </div>

        {/* Timeline */}
        <div className="space-y-4">
          {scheduleData[activeDay as keyof typeof scheduleData].map((item, index) => (
            <div
              key={index}
              className="flex items-start gap-6 p-6 rounded-2xl glass-card hover:bg-white/5 transition-colors"
            >
              {/* Time */}
              <div className="flex items-center gap-2 min-w-[80px]">
                <Clock className="h-4 w-4 text-[#FFD700]" />
                <span className="text-white font-medium">{item.time}</span>
              </div>

              {/* Content */}
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-white font-semibold text-lg">{item.title}</h3>
                  <span className="px-2 py-0.5 rounded-full text-xs bg-white/10 text-white/60">
                    {item.type}
                  </span>
                </div>
                {item.speaker && (
                  <div className="flex items-center gap-1 text-white/50 text-sm">
                    <User className="h-3.5 w-3.5" />
                    <span>{item.speaker}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
