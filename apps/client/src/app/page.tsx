export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-white mb-4 animate-fade-in">
          Magical Racing Championship
        </h1>
        <p className="text-xl text-gray-300 mb-8 animate-slide-up">
          AAA Browser Racing Game
        </p>
        <div className="space-x-4">
          <button className="px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-semibold transition-colors">
            Play Now
          </button>
          <button className="px-6 py-3 bg-secondary-600 hover:bg-secondary-700 text-white rounded-lg font-semibold transition-colors">
            Learn More
          </button>
        </div>
      </div>
    </main>
  );
}
