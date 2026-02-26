export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex">
      {/* Left panel - branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 flex-col items-center justify-center p-12 text-white">
        <div className="max-w-md text-center">
          <div className="h-16 w-16 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center mx-auto mb-6">
            <svg className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </div>
          <h1 className="text-4xl font-bold mb-4 tracking-tight">LiveChat</h1>
          <p className="text-lg text-white/80 leading-relaxed">
            Real-time messaging with the people who matter. Fast, reliable, and beautifully designed.
          </p>
          <div className="mt-10 grid grid-cols-3 gap-6 text-center">
            {[
              { label: "Real-time", desc: "Instant delivery" },
              { label: "Secure", desc: "End-to-end auth" },
              { label: "Groups", desc: "Team chats" },
            ].map((f) => (
              <div key={f.label} className="bg-white/10 rounded-xl p-4">
                <p className="font-bold text-sm">{f.label}</p>
                <p className="text-white/60 text-xs mt-1">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* Right panel - auth form */}
      <div className="flex-1 flex items-center justify-center bg-background p-6">
        {children}
      </div>
    </div>
  );
}
