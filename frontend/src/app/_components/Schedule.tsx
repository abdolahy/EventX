import React from 'react';

const schedule = [
  {
    time: '09:00 AM',
    title: 'Opening Ceremony',
    description: 'Welcome to the future of events.',
  },
  {
    time: '10:00 AM',
    title: 'Keynote: The Future of Tech',
    description: 'By John Doe, CEO of TechCorp.',
  },
  {
    time: '11:00 AM',
    title: 'Workshop: Designing for Tomorrow',
    description: 'With Jane Smith, Lead Designer.',
  },
  {
    time: '01:00 PM',
    title: 'Panel: AI and Creativity',
    description: 'Exploring the intersection of AI and creative fields.',
  },
];

const Schedule = () => {
  return (
    <section className="py-20 bg-black text-white">
      <div className="container mx-auto px-4">
        <h2 className="text-4xl font-bold text-center mb-12">Event Schedule</h2>
        <div className="max-w-3xl mx-auto">
          {schedule.map((item, index) => (
            <div key={index} className="flex items-center mb-8">
              <div className="w-32 text-right pr-8">
                <p className="text-purple-400 font-semibold">{item.time}</p>
              </div>
              <div className="flex-1 pl-8 border-l-2 border-purple-500">
                <h3 className="text-2xl font-bold">{item.title}</h3>
                <p className="text-neutral-400">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Schedule;
