"use client";

import { Button } from "@/components/ui/button";
import { Ban, Shield } from "lucide-react";

interface BannedScreenProps {
  onSignOut: () => void;
  userName?: string;
}

export function BannedScreen({ onSignOut, userName }: BannedScreenProps) {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md text-center">
        <div className="w-20 h-20 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mx-auto mb-6">
          <Ban className="w-10 h-10 text-red-600 dark:text-red-400" />
        </div>
        
        <h1 className="text-5xl md:text-6xl font-black text-red-600 dark:text-red-400 mb-4 tracking-tight">
          YOU'RE BANNED
        </h1>
        
        <p className="text-lg text-foreground mb-2">
          Hello {userName || "User"},
        </p>
        
        <p className="text-muted-foreground mb-6">
          Your account has been banned by an administrator. You can no longer access 
          the platform features including creating events, booking events, or commenting.
        </p>
        
        <div className="bg-card border rounded-lg p-4 mb-6 text-sm text-muted-foreground">
          <div className="flex items-center gap-2 mb-2">
            <Shield className="w-4 h-4" />
            <span className="font-medium">Why was I banned?</span>
          </div>
          <ul className="list-disc list-inside space-y-1 ml-1">
            <li>Violation of community guidelines</li>
            <li>Inappropriate content or behavior</li>
            <li>Organization policy violations</li>
          </ul>
        </div>
        
        <p className="text-sm text-muted-foreground mb-6">
          If you believe this is a mistake, please contact the platform administrator.
        </p>
        
        <Button onClick={onSignOut} variant="destructive" className="w-full">
          Sign Out
        </Button>
      </div>
    </div>
  );
}
