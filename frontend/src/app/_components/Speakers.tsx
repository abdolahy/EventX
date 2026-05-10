import React from 'react';
import Image from 'next/image';

const speakers = [
  {
    name: 'John Doe',
    title: 'CEO, TechCorp',
    image: '/speakers/speaker1.jpg',
  },
  {
    name: 'Jane Smith',
    title: 'Lead Designer, CreativeMinds',
    image: '/speakers/speaker2.jpg',
  },
  {
    name: 'Samuel Green',
    title: 'Head of Innovation, FutureWorks',
    image: '/speakers/speaker3.jpg',
  },
    {
    name: 'Samuel Green',
    title: 'Head of Innovation, FutureWorks',
    image: '/speakers/speaker3.jpg',
  },
];

const Speakers = () => {
  return (
    <section className="py-20 bg-black">
      <div className="container mx-auto px-4">
        <h2 className="text-4xl font-bold text-center text-white mb-12">Our Speakers</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
          {speakers.map((speaker, index) => (
            <div key={index} className="bg-neutral-900 rounded-lg p-6 text-center group">
              <div className="relative w-32 h-32 mx-auto mb-4 rounded-full overflow-hidden border-4 border-purple-500 transform group-hover:scale-110 transition-transform duration-300">
                <Image
                  src={speaker.image}
                  alt={speaker.name}
                  layout="fill"
                  objectFit="cover"
                />
              </div>
              <h3 className="text-xl font-bold text-white">{speaker.name}</h3>
              <p className="text-neutral-400">{speaker.title}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Speakers;
