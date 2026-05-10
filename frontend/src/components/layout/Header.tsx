import Link from "next/link";

const Header = () => {
  return (
    <header className="bg-transparent text-white py-4 px-8 flex justify-between items-center absolute w-full top-0 z-10">
      <div className="text-2xl font-bold">
        <Link href="/">EVENTX</Link>
      </div>
      <nav className="hidden md:flex items-center space-x-8">
        <Link href="#about" className="hover:text-gray-300">About</Link>
        <Link href="#speakers" className="hover:text-gray-300">Speakers</Link>
        <Link href="#schedule" className="hover:text-gray-300">Schedule</Link>
        <Link href="#sponsors" className="hover:text-gray-300">Sponsors</Link>
        <Link href="#contact" className="hover:text-gray-300">Contact</Link>
      </nav>
      <div>
        <button className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-full">
          Get Tickets
        </button>
      </div>
    </header>
  );
};

export default Header;
