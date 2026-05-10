import Link from "next/link";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-black border-t border-purple-500/30 mt-20">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 text-center md:text-left">
          <div className="md:col-span-1">
            <Link href="/" className="text-3xl font-bold text-white">EventX</Link>
            <p className="text-neutral-400 mt-4 max-w-xs mx-auto md:mx-0">
              Re-imagining event experiences.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8">
            <div>
              <h3 className="font-semibold text-white">Quick Links</h3>
              <ul className="space-y-3 mt-4">
                <li><Link href="/events" className="text-neutral-400 hover:text-white transition-colors">Browse Events</Link></li>
                <li><Link href="/schedule" className="text-neutral-400 hover:text-white transition-colors">Schedule</Link></li>
                <li><Link href="/sponsors" className="text-neutral-400 hover:text-white transition-colors">Sponsors</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-white">Legal</h3>
              <ul className="space-y-3 mt-4">
                <li><Link href="/privacy-policy" className="text-neutral-400 hover:text-white transition-colors">Privacy Policy</Link></li>
                <li><Link href="/terms" className="text-neutral-400 hover:text-white transition-colors">Terms of Service</Link></li>
              </ul>
            </div>
          </div>

          <div className="md:text-right">
            <h3 className="font-semibold text-white">Follow Us</h3>
            <div className="flex justify-center md:justify-end gap-4 mt-4">
              {/* Social media icons would go here */}
            </div>
          </div>
        </div>

        <div className="border-t border-purple-500/30 mt-12 pt-6 text-center text-neutral-500 text-sm">
          <p>© {currentYear} EventX. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
