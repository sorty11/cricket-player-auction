import { useState, useEffect } from 'react'
import axios from 'axios'

const API_URL = '/api'

function LiveAuction() {
  const [players, setPlayers] = useState([])
  const [auction, setAuction] = useState(null)
  const [bidAmount, setBidAmount] = useState('')
  const [teamName, setTeamName] = useState('')
  const [loading, setLoading] = useState(true)
  const [selectedPlayerId, setSelectedPlayerId] = useState('')

  useEffect(() => {
    fetchPlayers()
    fetchAuction()
    const interval = setInterval(fetchAuction, 2000) // Poll every 2 seconds
    return () => clearInterval(interval)
  }, [])

  const fetchPlayers = async () => {
    try {
      const response = await axios.get(`${API_URL}/players`)
      const available = response.data.filter(p => !p.sold)
      setPlayers(available)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching players:', error)
      setLoading(false)
    }
  }

  const fetchAuction = async () => {
    try {
      const response = await axios.get(`${API_URL}/auction`)
      setAuction(response.data)
    } catch (error) {
      console.error('Error fetching auction:', error)
    }
  }

  const startAuction = async () => {
    if (!selectedPlayerId) {
      alert('Please select a player to start the auction')
      return
    }
    try {
      await axios.post(`${API_URL}/auction/start`, { playerId: selectedPlayerId })
      fetchAuction()
      fetchPlayers()
    } catch (error) {
      alert('Error starting auction: ' + (error.response?.data?.error || error.message))
    }
  }

  const placeBid = async (e) => {
    e.preventDefault()
    if (!teamName || !bidAmount) {
      alert('Please enter team name and bid amount')
      return
    }
    try {
      await axios.post(`${API_URL}/auction/bid`, {
        teamName,
        amount: parseFloat(bidAmount)
      })
      setBidAmount('')
      fetchAuction()
    } catch (error) {
      alert('Error placing bid: ' + (error.response?.data?.error || error.message))
    }
  }

  const completeAuction = async () => {
    if (window.confirm('Complete auction for this player?')) {
      try {
        await axios.post(`${API_URL}/auction/complete`)
        fetchAuction()
        fetchPlayers()
        setSelectedPlayerId('')
      } catch (error) {
        alert('Error completing auction: ' + (error.response?.data?.error || error.message))
      }
    }
  }

  const getCurrentHighestBid = () => {
    if (!auction || !auction.bids || auction.bids.length === 0) {
      return auction?.currentPlayer?.basePrice || 0
    }
    return Math.max(...auction.bids.map(b => b.amount))
  }

  const getWinningTeam = () => {
    if (!auction || !auction.bids || auction.bids.length === 0) return null
    const highestBid = auction.bids.reduce((max, bid) => 
      bid.amount > max.amount ? bid : max, auction.bids[0]
    )
    return highestBid.teamName
  }

  if (loading) {
    return <div className="text-center py-12">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-slate-800">Live Auction</h2>
        {auction?.status === 'idle' && (
          <div className="flex items-center space-x-4">
            <select
              value={selectedPlayerId}
              onChange={(e) => setSelectedPlayerId(e.target.value)}
              className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="">Select a player</option>
              {players.map(player => (
                <option key={player.id} value={player.id}>
                  {player.name} - {player.role} (₹{player.basePrice.toLocaleString('en-IN')})
                </option>
              ))}
            </select>
            <button
              onClick={startAuction}
              disabled={!selectedPlayerId}
              className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors shadow-md disabled:bg-slate-400 disabled:cursor-not-allowed"
            >
              Start Auction
            </button>
          </div>
        )}
      </div>

      {auction?.status === 'active' && auction.currentPlayer && (
        <div className="bg-gradient-to-br from-primary-50 to-primary-100 rounded-xl shadow-xl border-2 border-primary-200 p-8">
          <div className="text-center mb-6">
            <div className="inline-block px-4 py-2 bg-red-600 text-white rounded-full text-sm font-semibold mb-4 animate-pulse">
              🔴 LIVE
            </div>
            <h3 className="text-4xl font-bold text-slate-800 mb-2">
              {auction.currentPlayer.name}
            </h3>
            <div className="flex justify-center items-center space-x-4 text-slate-600">
              <span className="px-3 py-1 bg-white rounded-full text-sm font-medium">
                {auction.currentPlayer.role}
              </span>
              {auction.currentPlayer.country && (
                <span className="px-3 py-1 bg-white rounded-full text-sm font-medium">
                  {auction.currentPlayer.country}
                </span>
              )}
              {auction.currentPlayer.age && (
                <span className="px-3 py-1 bg-white rounded-full text-sm font-medium">
                  Age: {auction.currentPlayer.age}
                </span>
              )}
            </div>
          </div>

          <div className="bg-white rounded-lg p-6 mb-6 shadow-md">
            <div className="text-center">
              <div className="text-sm text-slate-600 mb-2">Current Highest Bid</div>
              <div className="text-5xl font-bold text-primary-600 mb-2">
                ₹{getCurrentHighestBid().toLocaleString('en-IN')}
              </div>
              {getWinningTeam() && (
                <div className="text-lg text-slate-700 font-medium">
                  Leading: {getWinningTeam()}
                </div>
              )}
            </div>
          </div>

          <form onSubmit={placeBid} className="bg-white rounded-lg p-6 shadow-md mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Team Name
                </label>
                <input
                  type="text"
                  required
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Enter your team name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Bid Amount (₹)
                </label>
                <input
                  type="number"
                  required
                  min={getCurrentHighestBid() + 0.01}
                  step="0.01"
                  value={bidAmount}
                  onChange={(e) => setBidAmount(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder={`Min: ₹${(getCurrentHighestBid() + 0.01).toLocaleString('en-IN')}`}
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-semibold text-lg shadow-md"
            >
              Place Bid
            </button>
          </form>

          <div className="bg-white rounded-lg p-6 shadow-md">
            <h4 className="text-lg font-semibold text-slate-800 mb-4">Bidding History</h4>
            {auction.bids && auction.bids.length > 0 ? (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {auction.bids
                  .slice()
                  .reverse()
                  .map((bid) => (
                    <div
                      key={bid.id}
                      className="flex justify-between items-center p-3 bg-slate-50 rounded-lg border border-slate-200"
                    >
                      <div>
                        <span className="font-semibold text-slate-800">{bid.teamName}</span>
                        <span className="text-sm text-slate-500 ml-2">
                          {new Date(bid.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <span className="font-bold text-primary-600">
                        ₹{bid.amount.toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))}
              </div>
            ) : (
              <div className="text-center text-slate-500 py-4">
                No bids yet. Be the first to bid!
              </div>
            )}
          </div>

          <div className="mt-6 text-center">
            <button
              onClick={completeAuction}
              className="px-8 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold shadow-md"
            >
              Complete Auction
            </button>
          </div>
        </div>
      )}

      {auction?.status === 'idle' && (
        <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-12 text-center">
          <div className="text-6xl mb-4">🏏</div>
          <h3 className="text-2xl font-semibold text-slate-800 mb-2">
            No Active Auction
          </h3>
          <p className="text-slate-600 mb-6">
            Select a player from the dropdown above and click "Start Auction" to begin.
          </p>
          {players.length === 0 && (
            <p className="text-sm text-slate-500">
              No available players. Add players from the Players page first.
            </p>
          )}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">
          Available Players ({players.length})
        </h3>
        {players.length === 0 ? (
          <div className="text-center py-8 text-slate-500">
            No available players. All players have been sold or no players added yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {players.map((player) => (
              <div
                key={player.id}
                className="border border-slate-200 rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="font-semibold text-slate-800 mb-1">{player.name}</div>
                <div className="text-sm text-slate-600 space-y-1">
                  <div>{player.role}</div>
                  <div>Base Price: ₹{player.basePrice.toLocaleString('en-IN')}</div>
                  {player.country && <div>{player.country}</div>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default LiveAuction
