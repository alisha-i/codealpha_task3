import { Link } from 'react-router-dom';
import { CheckSquare, Users, LayoutDashboard, Zap } from 'lucide-react';

export default function Home() {
  return (
    <main className="max-w-6xl mx-auto px-6 pt-16 pb-24">
      {/* Hero Section */}
      <div className="flex flex-col md:flex-row items-center justify-center gap-12 lg:gap-16 mb-20">
        
        {/* Left Content */}
        <div className="flex-1 text-center md:text-left">
          <div className="inline-block bg-pink-500/10 text-pink-500 dark:text-pink-400 rounded-full px-4 py-1.5 text-sm font-bold w-fit mb-6 shadow-sm border border-pink-500/20">
            ✨ Welcome to ProjectVibe
          </div>
          <h2 className="text-4xl md:text-5xl font-black mb-6 leading-tight">
            Manage your tasks with a <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-indigo-500">
              beautiful aesthetic.
            </span>
          </h2>
          <p className="opacity-80 text-base md:text-lg mb-8 max-w-md mx-auto md:mx-0 leading-relaxed">
            A collaborative project management tool designed for modern teams. Visually stunning, fluid, and highly functional without the clutter.
          </p>
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
            <Link to="/register" className="bg-pink-500 hover:bg-pink-600 text-white px-8 py-3.5 rounded-xl font-bold shadow-lg shadow-pink-500/30 transition-all active:scale-95">
              Get Started for Free
            </Link>
            <Link to="/login" className="glass px-8 py-3.5 rounded-xl font-bold hover:bg-black/5 dark:hover:bg-white/10 transition-all active:scale-95 text-center">
              Log In
            </Link>
          </div>
        </div>

        {/* Right UI Mockup */}
        <div className="flex-1 w-full max-w-lg mx-auto md:mx-0">
          <div className="glass p-4 sm:p-6 rounded-3xl shadow-2xl border border-black/10 dark:border-white/10 transition-transform duration-500 hover:-translate-y-1">
            {/* Mockup Header */}
            <div className="flex items-center justify-between mb-6 border-b border-black/5 dark:border-white/10 pb-4">
              <div className="flex gap-2">
                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                <div className="w-3 h-3 rounded-full bg-green-400"></div>
              </div>
              <div className="flex gap-2">
                <div className="h-6 w-20 bg-pink-500/20 rounded-lg"></div>
                <div className="h-6 w-8 bg-indigo-500/20 rounded-lg"></div>
              </div>
            </div>
            
            {/* Mockup Columns */}
            <div className="grid grid-cols-2 gap-4">
              {/* Column 1 */}
              <div className="bg-black/5 dark:bg-white/5 rounded-2xl p-4">
                <div className="h-4 w-16 bg-black/20 dark:bg-white/20 rounded mb-4"></div>
                <div className="space-y-3">
                  <div className="glass p-3 rounded-xl border border-black/5 dark:border-white/5 shadow-sm">
                    <div className="h-3 w-8 bg-red-500/50 rounded mb-2"></div>
                    <div className="h-3 w-full bg-black/20 dark:bg-white/20 rounded mb-2"></div>
                    <div className="h-3 w-2/3 bg-black/20 dark:bg-white/20 rounded"></div>
                  </div>
                  <div className="glass p-3 rounded-xl border border-black/5 dark:border-white/5 shadow-sm">
                    <div className="h-3 w-10 bg-yellow-500/50 rounded mb-2"></div>
                    <div className="h-3 w-full bg-black/20 dark:bg-white/20 rounded"></div>
                  </div>
                </div>
              </div>

              {/* Column 2 */}
              <div className="bg-black/5 dark:bg-white/5 rounded-2xl p-4">
                <div className="h-4 w-20 bg-black/20 dark:bg-white/20 rounded mb-4"></div>
                <div className="space-y-3">
                  <div className="glass p-3 rounded-xl border border-black/5 dark:border-white/5 shadow-sm">
                    <div className="h-3 w-12 bg-green-500/50 rounded mb-2"></div>
                    <div className="h-3 w-full bg-black/20 dark:bg-white/20 rounded mb-2"></div>
                    <div className="h-3 w-4/5 bg-black/20 dark:bg-white/20 rounded"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Feature Cards in One Line */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass rounded-3xl p-6 flex flex-col justify-center group hover:-translate-y-2 transition-transform cursor-pointer shadow-lg">
          <div className="bg-indigo-500/10 text-indigo-500 dark:text-indigo-400 p-3 rounded-xl w-fit mb-4">
            <CheckSquare size={24} />
          </div>
          <div>
            <h3 className="text-lg font-bold mb-1">Kanban Boards</h3>
            <p className="opacity-70 text-sm">Drag and drop your tasks effortlessly across customizable columns.</p>
          </div>
        </div>

        <div className="glass rounded-3xl p-6 flex flex-col justify-center group hover:-translate-y-2 transition-transform cursor-pointer shadow-lg">
          <div className="bg-pink-500/10 text-pink-500 dark:text-pink-400 p-3 rounded-xl w-fit mb-4">
            <Users size={24} />
          </div>
          <div>
            <h3 className="text-lg font-bold mb-1">Real-time Collab</h3>
            <p className="opacity-70 text-sm">See updates instantly as your team works together on projects.</p>
          </div>
        </div>

        <div className="glass rounded-3xl p-6 flex flex-col justify-center group hover:-translate-y-2 transition-transform cursor-pointer shadow-lg">
          <div className="bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 p-3 rounded-xl w-fit mb-4">
            <LayoutDashboard size={24} />
          </div>
          <div>
            <h3 className="text-lg font-bold mb-1">Clean Workspaces</h3>
            <p className="opacity-70 text-sm">Organize your work into unlimited project boards.</p>
          </div>
        </div>

        <div className="glass rounded-3xl p-6 flex flex-col justify-center group hover:-translate-y-2 transition-transform cursor-pointer shadow-lg">
          <div className="bg-green-500/10 text-green-600 dark:text-green-400 p-3 rounded-xl w-fit mb-4">
            <Zap size={24} />
          </div>
          <div>
            <h3 className="text-lg font-bold mb-1">Lightning Fast</h3>
            <p className="opacity-70 text-sm">Everything syncs instantly without annoying page reloads.</p>
          </div>
        </div>
      </div>
    </main>
  );
}
