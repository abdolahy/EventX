import React from 'react';
import Image from 'next/image';

const sponsors = [
  { name: 'TechCorp', logo: '/sponsors/techcorp.svg' },
  { name: 'CreativeMinds', logo: '/sponsors/creativeminds.svg' },
  { name: 'FutureWorks', logo: '/sponsors/futureworks.svg' },
  { name: 'InnovateX', logo: '/sponsors/innovatex.svg' },
  { name: 'QuantumLeap', logo: '/sponsors/quantumleap.svg' },
  { name: 'Stellar', logo: '/sponsors/stellar.svg' },
];

const Sponsors = () => {
  return (
    <section className="py-20 bg-gray-900">
      <div className="container mx-auto px-4">
        <h2 className="text-4xl font-bold text-center text-white mb-12">Our Valued Sponsors</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 items-center">
          {sponsors.map((sponsor, index) => (
            <div key={index} className="flex justify-center">
              <span className="text-gray-400 text-lg">{sponsor.name}</span>
            </div>
          ))}
        </div>
        <div className="text-center mt-12">
          <button className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-8 rounded-full transition-all duration-300">
            Become a Sponsor
          </button>
        </div>
      </div>
    </section>
  );
};

export default Sponsors;
