function DecorativeBlobs() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {/* Top-left blob */}
      <div className="absolute -top-8 -left-8 w-96 h-96 opacity-10 filter blur-lg">
        <svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="nudeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#e3dcd6" />
              <stop offset="100%" stopColor="#d6c9bf" />
            </linearGradient>
          </defs>
          <path
            d="M200,100 Q150,50 100,100 T50,200 Q50,250 100,300 T200,350 Q250,350 300,300 T350,200 Q350,150 300,100 T200,100"
            fill="url(#nudeGradient)"
          />
        </svg>
      </div>

      {/* Bottom-right blob */}
      <div className="absolute -bottom-16 -right-16 w-80 h-80 opacity-6 filter blur-2xl">
        <svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="accentGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#4f46e5" />
              <stop offset="100%" stopColor="#3b30c8" />
            </linearGradient>
          </defs>
          <path
            d="M200,50 Q100,50 50,150 T100,300 Q150,350 250,300 T400,200 Q400,100 300,50 T200,50"
            fill="url(#accentGradient)"
          />
        </svg>
      </div>
    </div>
  );
}

export default DecorativeBlobs;

