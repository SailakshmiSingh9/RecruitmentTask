import DecorativeBlobs from './DecorativeBlobs';

function ThemeWrapper({ children, twoColumn = false, leftColumn = null }) {
  if (twoColumn) {
    return (
      <div className="min-h-screen bg-nude-50 relative">
        <DecorativeBlobs />
        <div className="max-w-7xl mx-auto px-6 py-12 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-8">
            {/* Left column - sidebar */}
            <div className="hidden lg:block">
              {leftColumn}
            </div>
            {/* Right column - main content */}
            <div className="flex-1">
              {children}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-nude-50 relative">
      <DecorativeBlobs />
      <div className="max-w-7xl mx-auto px-6 py-12 relative z-10">
        {children}
      </div>
    </div>
  );
}

export default ThemeWrapper;

