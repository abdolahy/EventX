"use client";

// Full-screen "your account is banned" fallback.
//
// Rendered wherever the app detects `user.isBanned` — currently from
// the root layout so the ban takes effect the moment the user's profile
// hydrates, regardless of which route they tried to land on. The only
// interaction offered is sign-out; everything else is static content.

import { Button } from "@/components/ui/button";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { motion } from "framer-motion";
import { Navbar } from "@/components/landing";

interface BannedScreenProps {
  onSignOut: () => void;
  userName?: string;
}

export function BannedScreen({ onSignOut, userName }: BannedScreenProps) {
  const AlertTriangleIcon = iconRegistry.alertTriangle;

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex flex-col">
      <Navbar />
      
      <main className="flex-1 flex items-center justify-center p-4 pt-20">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-lg"
        >
          {/* Main Card */}
          <div className=" bg-[var(--color-surface)] border border-[var(--color-border)] border border-red-500/20 p-8 md:p-10 text-center relative overflow-hidden">
            {/* Background glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-red-500/10 rounded-full blur-[100px]" />
            
            <div className="relative z-10">
              {/* Icon */}
              <motion.div 
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.1 }}
                className="w-24 h-24 rounded-full bg-gradient-to-br from-red-500/20 to-red-600/10 flex items-center justify-center mx-auto mb-6 border border-red-500/30"
              >
                <iconRegistry.ban className="w-12 h-12 text-red-500" />
              </motion.div>
              
              {/* Title */}
              <h1 className="text-4xl md:text-5xl font-black text-white mb-4 tracking-tight">
                <span className="text-red-500">ACCOUNT</span> BANNED
              </h1>
              
              {/* User greeting */}
              <p className="text-lg text-white/70 mb-2">
                Hello <span className="text-white font-semibold">{userName || "User"}</span>,
              </p>
              
              {/* Description */}
              <p className="text-white/50 mb-8 max-w-md mx-auto">
                Your account has been banned by an administrator. You can no longer access 
                the platform features including creating events, booking events, or commenting.
              </p>
              
              {/* Why banned section */}
              <div className=" bg-white/5 border border-white/10 p-5 mb-6 text-left">
                <div className="flex items-center gap-2 mb-4">
                  <div className="h-8 w-8 rounded-lg bg-red-500/20 flex items-center justify-center">
                    <AlertTriangleIcon className="w-4 h-4 text-red-500" />
                  </div>
                  <span className="font-semibold text-white">Why was I banned?</span>
                </div>
                <ul className="space-y-3">
                  <li className="flex items-start gap-3 text-sm text-white/60">
                    <div className="h-1.5 w-1.5 rounded-full bg-red-500 mt-2 shrink-0" />
                    Violation of community guidelines
                  </li>
                  <li className="flex items-start gap-3 text-sm text-white/60">
                    <div className="h-1.5 w-1.5 rounded-full bg-red-500 mt-2 shrink-0" />
                    Inappropriate content or behavior
                  </li>
                  <li className="flex items-start gap-3 text-sm text-white/60">
                    <div className="h-1.5 w-1.5 rounded-full bg-red-500 mt-2 shrink-0" />
                    Organization policy violations
                  </li>
                </ul>
              </div>
              
              {/* Contact info */}
              <div className="flex items-center justify-center gap-2 text-sm text-white/40 mb-8">
                <iconRegistry.mail className="w-4 h-4" />
                <span>If you believe this is a mistake, please contact the platform administrator</span>
              </div>
              
              {/* Sign out button */}
              <Button 
                onClick={onSignOut} 
                className="w-full bg-red-500 hover:bg-red-600 text-white font-bold rounded-full py-6 text-lg group"
              >
                <iconRegistry.logout className="w-5 h-5 mr-2 group-hover:translate-x-1 transition-transform" />
                Sign Out
              </Button>
            </div>
          </div>
          
          {/* Footer note */}
          <p className="text-center text-white/30 text-sm mt-6">
            Eventix Platform • Account Suspended
          </p>
        </motion.div>
      </main>
    </div>
  );
}
