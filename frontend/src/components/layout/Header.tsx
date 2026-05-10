'use client';

import { useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';

const LoginModal = dynamic(() => import('@/components/auth/LoginModal').then(m => m.LoginModal), { ssr: false });
const SignupModal = dynamic(() => import('@/components/auth/SignupModal').then(m => m.SignupModal), { ssr: false });

const Header = () => {
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [signupModalOpen, setSignupModalOpen] = useState(false);

  return (
    <>
      <header className="bg-transparent text-white py-4 px-8 flex justify-between items-center absolute w-full top-0 z-10">
        <div className="text-2xl font-bold">
          <Link href="/">EVENTX</Link>
        </div>
        <nav className="hidden md:flex items-center space-x-8">
          <Link href="#about" className="hover:text-gray-300">About</Link>
          <Link href="#sponsors" className="hover:text-gray-300">Sponsors</Link>
          <Link href="#contact" className="hover:text-gray-300">Contact</Link>
        </nav>
        <div className="flex items-center gap-4">
          <button onClick={() => setLoginModalOpen(true)} className="font-semibold hover:text-gray-300">Login</button>
          <button onClick={() => setSignupModalOpen(true)} className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-full">
            Sign Up
          </button>
        </div>
      </header>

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
