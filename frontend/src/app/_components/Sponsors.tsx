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
    <section className="py-20 bg-black">
      <div className="container mx-auto px-4">
        <h2 className="text-4xl font-bold text-center text-white mb-12">Our Sponsors</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 items-center">
          {sponsors.map((sponsor, index) => (
            <div key={index} className="flex justify-center grayscale hover:grayscale-0 transition-all duration-300">
              <Image
                src={sponsor.logo}
                alt={sponsor.name}
                width={120}
                height={60}
                objectFit="contain"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Sponsors;
