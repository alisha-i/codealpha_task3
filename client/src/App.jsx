import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom'
import { Moon, Sun, Layout } from 'lucide-react'
import { AuthProvider } from './context/AuthContext'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import ProjectBoard from './pages/ProjectBoard'
import './index.css'

function App() {
  const [darkMode, setDarkMode] = useState(false)

  // Initialize dark mode based on user preference
  useEffect(() => {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setDarkMode(true)
    }
  }, [])

  // Apply dark mode class to html element
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [darkMode])

  return (
    <AuthProvider>
      <Router>
        {/* Aurora Background */}
        <div className="aurora-bg">
          <div className="aurora-blob aurora-blob-1"></div>
          <div className="aurora-blob aurora-blob-2"></div>
          <div className="aurora-blob aurora-blob-3"></div>
        </div>

        {/* Main Content */}
        <div className="min-h-screen p-6 sm:p-12 font-sans relative z-10 text-[var(--text-color)]">
          {/* Navbar */}
          <nav className="glass rounded-2xl p-4 mb-8 flex justify-between items-center max-w-6xl mx-auto">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="bg-pink-500 text-white p-2 rounded-xl group-hover:bg-pink-600 transition-colors">
                <Layout size={24} />
              </div>
              <h1 className="text-xl font-bold tracking-tight">ProjectVibe</h1>
            </Link>
            
            <button 
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
              aria-label="Toggle Dark Mode"
            >
              {darkMode ? <Sun size={24} /> : <Moon size={24} />}
            </button>
          </nav>

          <div className="max-w-6xl mx-auto">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/project/:id" element={<ProjectBoard />} />
            </Routes>
          </div>
        </div>
      </Router>
    </AuthProvider>
  )
}

export default App
