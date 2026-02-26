"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Rocket, ShieldAlert, Key, Database } from "lucide-react";

export default function SetupHelper() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-50 p-6 font-sans">
      <Card className="max-w-xl w-full shadow-2xl border-2">
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
            <Rocket className="w-8 h-8 text-blue-600" />
          </div>
          <CardTitle className="text-3xl font-bold tracking-tight">Setup Required</CardTitle>
          <CardDescription className="text-lg">
            Complete these steps to launch your LiveChat application.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-start gap-4 p-4 bg-white rounded-xl border-2 border-slate-100 hover:border-blue-100 transition-colors">
              <div className="mt-1 bg-amber-100 p-2 rounded-lg">
                <ShieldAlert className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800">Invalid Clerk Key</h3>
                <p className="text-sm text-slate-500 leading-relaxed">
                  Your <code className="bg-slate-100 px-1 rounded">NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY</code> is currently a placeholder.
                </p>
                <a 
                  href="https://dashboard.clerk.com/" 
                  target="_blank" 
                  className="text-sm text-blue-600 font-medium hover:underline mt-2 inline-block"
                >
                  Get your key from Clerk Dashboard →
                </a>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 bg-white rounded-xl border-2 border-slate-100 hover:border-blue-100 transition-colors">
              <div className="mt-1 bg-purple-100 p-2 rounded-lg">
                <Database className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800">Convex Connection</h3>
                <p className="text-sm text-slate-500 leading-relaxed">
                  Ensure your <code className="bg-slate-100 px-1 rounded">NEXT_PUBLIC_CONVEX_URL</code> is correctly set in <code className="bg-slate-100 px-1 rounded text-red-500 font-mono">.env.local</code>.
                </p>
                <a 
                  href="https://dashboard.convex.dev/" 
                  target="_blank" 
                  className="text-sm text-blue-600 font-medium hover:underline mt-2 inline-block"
                >
                  Configure Convex Backend →
                </a>
              </div>
            </div>
          </div>

          <div className="p-4 bg-slate-900 text-white rounded-xl">
            <h4 className="font-mono text-xs uppercase tracking-widest text-slate-400 mb-2">Terminal Command</h4>
            <code className="text-sm font-mono block">npx convex dev</code>
            <p className="text-[10px] text-slate-400 mt-2 italic">
              * This will generate types and keep your local backend in sync.
            </p>
          </div>

          <p className="text-center text-xs text-slate-400">
            Once you update <code className="font-mono">.env.local</code> and restart the server, the app will initialize automatically.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
