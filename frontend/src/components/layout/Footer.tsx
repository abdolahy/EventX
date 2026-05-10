const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white py-8 px-8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <h3 className="text-xl font-bold mb-4">EVENTX</h3>
          <p className="text-gray-400">The best events, in one place.</p>
        </div>
        <div>
          <h4 className="font-bold mb-4">Quick Links</h4>
          <ul className="space-y-2">
            <li><a href="#about" className="hover:text-gray-300">About</a></li>
            <li><a href="#speakers" className="hover:text-gray-300">Speakers</a></li>
            <li><a href="#schedule" className="hover:text-gray-300">Schedule</a></li>
            <li><a href="#sponsors" className="hover:text-gray-300">Sponsors</a></li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold mb-4">Contact Us</h4>
          <ul className="space-y-2">
            <li><a href="mailto:info@eventx.com" className="hover:text-gray-300">info@eventx.com</a></li>
            <li><a href="tel:+1234567890" className="hover:text-gray-300">+1 234 567 890</a></li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold mb-4">Follow Us</h4>
          <div className="flex space-x-4">
            <a href="#" className="hover:text-gray-300">Facebook</a>
            <a href="#" className="hover:text-gray-300">Twitter</a>
            <a href="#" className="hover:text-gray-300">Instagram</a>
          </div>
        </div>
      </div>
      <div className="text-center text-gray-500 mt-8">
        &copy; 2024 EVENTX. All rights reserved.<br />
        Made with ❤️ by <a href="https://github.com/AbdellahCharik" target="_blank" rel="noopener noreferrer" className="text-purple-400 hover:underline">Abdellah Charik</a> and <a href="https://zaid-elb.vercel.app" target="_blank" rel="noopener noreferrer" className="text-purple-400 hover:underline">Zaid El Bakkali</a>
      </div>
    </footer>
  );
};

export default Footer;
