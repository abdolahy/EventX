'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';
import dynamic from 'next/dynamic';

const LoginModal = dynamic(() => import('@/components/auth/LoginModal').then(m => m.LoginModal), { ssr: false });
const SignupModal = dynamic(() => import('@/components/auth/SignupModal').then(m => m.SignupModal), { ssr: false });

const Header = () => {
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [signupModalOpen, setSignupModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, loading, signOut } = useAuth();

  return (
    <>
      <header className="bg-transparent text-white py-4 px-8 flex justify-between items-center absolute w-full top-0 z-20">
        <div className="text-2xl font-bold">
          <Link href="/">EVENTX</Link>
        </div>
        <nav className="hidden md:flex items-center space-x-8">
          <Link href="/events" className="hover:text-gray-300">Explore Events</Link>
        </nav>
        <div className="hidden md:flex items-center gap-4">
          {loading ? (
            <div className="h-8 w-24 bg-gray-700 rounded-full animate-pulse" />
          ) : user ? (
            <>
              <Link href={user.isOrganizer ? "/dashboard/org" : "/dashboard"}>
                <span className="font-semibold hover:text-gray-300">Go to Dashboard</span>
              </Link>
              <button onClick={signOut} className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-full">
                Logout
              </button>
            </>
          ) : (
            <>
              <button onClick={() => setLoginModalOpen(true)} className="font-semibold hover:text-gray-300">Login</button>
              <button onClick={() => setSignupModalOpen(true)} className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-full">
                Sign Up
              </button>
            </>
          )}
        </div>
        <div className="md:hidden">
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7"></path></svg>
          </button>
        </div>
      </header>

      {/* Mobile Menu */}
      <div className={`fixed top-0 left-0 w-full h-full bg-gray-900 z-10 transform ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out md:hidden`}>
        <div className="flex justify-end p-8">
          <button onClick={() => setMobileMenuOpen(false)}>
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>
        <nav className="flex flex-col items-center space-y-8 mt-16">
          <Link href="/events" onClick={() => setMobileMenuOpen(false)} className="text-2xl hover:text-gray-300">Explore Events</Link>
          {loading ? (
            <div className="h-12 w-32 bg-gray-700 rounded-full animate-pulse" />
          ) : user ? (
            <>
              <Link href={user.isOrganizer ? "/dashboard/org" : "/dashboard"} onClick={() => setMobileMenuOpen(false)} className="text-2xl font-semibold hover:text-gray-300">Dashboard</Link>
              <button onClick={() => { signOut(); setMobileMenuOpen(false); }} className="text-2xl bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-full">
                Logout
              </button>
            </>
          ) : (
            <>
              <button onClick={() => { setLoginModalOpen(true); setMobileMenuOpen(false); }} className="text-2xl font-semibold hover:text-gray-300">Login</button>
              <button onClick={() => { setSignupModalOpen(true); setMobileMenuOpen(false); }} className="text-2xl bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-full">
                Sign Up
              </button>
            </>
          )}
        </nav>
      </div>

      {loginModalOpen && (
        <LoginModal
          onClose={() => setLoginModalOpen(false)}
          onSwitchToSignup={() => {
            setLoginModalOpen(false);
            setSignupModalOpen(true);
          }}
        />
      )}

      {signupModalOpen && (
        <SignupModal
          onClose={() => setSignupModalOpen(false)}
          onSwitchToLogin={() => {
            setSignupModalOpen(false);
            setLoginModalOpen(true);
          }}
        />
      )}
    </>
  );
};

export default Header;
