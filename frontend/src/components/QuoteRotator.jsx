import { useState, useEffect } from 'react';

const motivationalQuotes = [
  "The only way to do great work is to love what you do.",
  "Innovation distinguishes between a leader and a follower.",
  "Stay hungry, stay foolish.",
  "The future belongs to those who believe in their dreams.",
  "Success is walking from failure to failure with no loss of enthusiasm.",
  "Believe you can and you're halfway there.",
  "The best time to plant a tree was 20 years ago. The second best time is now.",
  "Don't watch the clock; do what it does. Keep going.",
  "The secret of getting ahead is getting started.",
  "Quality is not an act, it is a habit.",
  "Great things never come from comfort zones.",
  "Success is not final, failure is not fatal.",
  "Your limitation—it's only your imagination.",
  "Dream bigger. Do bigger.",
  "The harder you work, the luckier you get."
];

function QuoteRotator() {
  const [quote, setQuote] = useState('');
  const [fade, setFade] = useState(false);

  useEffect(() => {
    // Set initial quote
    setQuote(motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)]);
    
    // Change quote every 5 seconds with fade effect
    const interval = setInterval(() => {
      setFade(true);
      setTimeout(() => {
        setQuote(motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)]);
        setFade(false);
      }, 300);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex items-center justify-center px-4 py-8">
      <div className="relative max-w-xl w-full bg-gradient-to-br from-nude-100 to-nude-200 border border-nude-300 rounded-2xl p-10 shadow-soft overflow-hidden">
        {/* Subtle decorative glow */}
        <div className="absolute -top-40 -right-40 w-[420px] h-[420px] bg-accent-sage/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center text-center">
          <div className="quote-icon text-4xl mb-6 opacity-90">💡</div>
          <blockquote
            className={`quote-text font-display text-[1.75rem] leading-relaxed text-nude-800 italic transition-opacity duration-300 ${
              fade ? 'opacity-0' : 'opacity-100'
            }`}
          >
            “{quote}”
          </blockquote>
          <cite className="quote-author mt-4 text-sm text-nude-600 font-medium tracking-wide block">
            — Daily Inspiration
          </cite>
        </div>
      </div>
    </div>
  );
}

export default QuoteRotator;

