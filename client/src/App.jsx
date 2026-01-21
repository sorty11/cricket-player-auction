import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom'
import PlayerManagement from './components/PlayerManagement'
import LiveAuction from './components/LiveAuction'

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <nav className="bg-white shadow-lg border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex items-center">
                <h1 className="text-2xl font-bold text-primary-600">🏏 Cricket Auction</h1>
              </div>
              <div className="flex items-center space-x-4">
                <Link
                  to="/"
                  className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-primary-600 hover:bg-slate-50 rounded-md transition-colors"
                >
                  Players
                </Link>
                <Link
                  to="/auction"
                  className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-primary-600 hover:bg-slate-50 rounded-md transition-colors"
                >
                  Live Auction
                </Link>
              </div>
            </div>
          </div>
        </nav>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Routes>
            <Route path="/" element={<PlayerManagement />} />
            <Route path="/auction" element={<LiveAuction />} />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

export default App
