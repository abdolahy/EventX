'use client';

import React from 'react';

const day1 = [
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

const day2 = [
  {
    time: '09:00 AM',
    title: 'Morning Coffee & Networking',
    description: 'Meet and greet with fellow attendees.',
  },
  {
    time: '10:00 AM',
    title: 'Keynote: The Power of Storytelling',
    description: 'By Alice Johnson, Data Scientist.',
  },
  {
    time: '11:00 AM',
    title: 'Workshop: Building Scalable APIs',
    description: 'With Samuel Green, Head of Innovation.',
  },
  {
    time: '01:00 PM',
    title: 'Panel: The Future of Work',
    description: 'A discussion on remote work and collaboration.',
  },
];

import { useState } from 'react';

const Schedule = () => {
  const [activeTab, setActiveTab] = useState('day1');

  return (
    <section className="py-20 bg-gray-900 text-white">
      <div className="container mx-auto px-4">
        <h2 className="text-4xl font-bold text-center mb-12">Event Schedule</h2>
        <div className="flex justify-center mb-8">
          <button 
            className={`px-6 py-2 font-semibold rounded-l-lg ${activeTab === 'day1' ? 'bg-purple-600' : 'bg-gray-800'}`}
            onClick={() => setActiveTab('day1')}
          >
            Day 1
          </button>
          <button 
            className={`px-6 py-2 font-semibold rounded-r-lg ${activeTab === 'day2' ? 'bg-purple-600' : 'bg-gray-800'}`}
            onClick={() => setActiveTab('day2')}
          >
            Day 2
          </button>
        </div>
        <div className="max-w-3xl mx-auto">
          {(activeTab === 'day1' ? day1 : day2).map((item, index) => (
            <div key={index} className="flex items-center mb-8 bg-gray-800 p-4 rounded-lg">
              <div className="w-32 text-right pr-8">
                <p className="text-purple-400 font-semibold">{item.time}</p>
              </div>
              <div className="flex-1 pl-8 border-l-2 border-purple-500">
                <h3 className="text-2xl font-bold">{item.title}</h3>
                <p className="text-gray-400">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Schedule;
