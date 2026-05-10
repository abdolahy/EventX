import React from 'react';

const Contact = () => {
  return (
    <section id="contact" className="py-20 bg-gray-900 text-white">
      <div className="container mx-auto px-4 text-center">
        <h2 className="text-4xl font-bold mb-4">Get In Touch</h2>
        <p className="text-gray-400 max-w-2xl mx-auto mb-8">
          Have questions or want to get involved? We'd love to hear from you. Reach out to us for more information about tickets, sponsorships, or volunteering.
        </p>
        <a 
          href="mailto:contact@eventx.ma"
          className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-8 rounded-full transition-all duration-300"
        >
          Contact Us
        </a>
      </div>
    </section>
  );
};

export default Contact;
