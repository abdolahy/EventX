"use client";

import { motion } from "framer-motion";
import { Users, User } from "lucide-react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/landing";
import Link from "next/link";

export default function SignupChoicePage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[#0A0F1C]">
      <Navbar />
      <div className="min-h-screen flex items-center justify-center pt-16 px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-2xl"
        >
          <div className="text-center mb-10">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-3 text-white">
              Join Eventix
            </h1>
            <p className="text-white/60">
              How would you like to sign up?
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => router.push("/signup/user")}
              className="group p-8 rounded-xl bg-white/5 border-2 border-white/10 hover:border-[#FFD700]/50 transition-all duration-300 text-left cursor-pointer"
            >
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[#FFD700]/20 to-[#FF6B35]/20 flex items-center justify-center mb-5 group-hover:from-[#FFD700]/30 group-hover:to-[#FF6B35]/30 transition-colors">
                <User className="w-7 h-7 text-[#FFD700]" />
              </div>
              <h2 className="text-xl font-bold mb-2 text-white">Sign up as User</h2>
              <p className="text-white/60 text-sm leading-relaxed">
                Discover events, join organizations, and stay connected with your community.
              </p>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => router.push("/signup/organization")}
              className="group p-8 rounded-xl bg-white/5 border-2 border-white/10 hover:border-[#FF6B35]/50 transition-all duration-300 text-left cursor-pointer"
            >
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[#FF6B35]/20 to-[#FFD700]/20 flex items-center justify-center mb-5 group-hover:from-[#FF6B35]/30 group-hover:to-[#FFD700]/30 transition-colors">
                <Users className="w-7 h-7 text-[#FF6B35]" />
              </div>
              <h2 className="text-xl font-bold mb-2 text-white">Sign up as Organization</h2>
              <p className="text-white/60 text-sm leading-relaxed">
                Create and manage events, grow your organization, and engage with members.
              </p>
            </motion.button>
          </div>

          <p className="text-center text-sm text-white/60 mt-8">
            Already have an account?{" "}
            <Link href="/login" className="text-[#FFD700] font-medium hover:underline">
              Log in
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
