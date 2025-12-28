export default function CatalystText() {
    return (
        <div className="min-h-screen bg-[#0b1e3f] text-white px-8 py-4">
        
        {/* Shadow layer */}
        <div className="absolute -inset-1 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-800 opacity-40 blur transition-all duration-1000 group-hover:opacity-60 group-hover:duration-200"></div>
        
        {/* Main text */}
        <div className="relative flex items-center gap-2 rounded-lg bg-gradient-to-r from-cyan-400 to-blue-600 px-4 py-2 leading-none">
          <span className="text-4xl font-black uppercase tracking-wider text-transparent bg-clip-text">
            IT CATALYST
          </span>
          <span className="rounded-full bg-black/20 px-3 py-1 text-sm font-bold text-white">
            1.0
          </span>
        </div>
      </div>
    );
  }