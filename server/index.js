const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, '../client/dist')));

const DATA_DIR = path.join(__dirname, 'data');
const PLAYERS_FILE = path.join(DATA_DIR, 'players.json');
const AUCTION_FILE = path.join(DATA_DIR, 'auction.json');

// Ensure data directory exists
async function ensureDataDir() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    // Initialize files if they don't exist
    try {
      await fs.access(PLAYERS_FILE);
    } catch {
      await fs.writeFile(PLAYERS_FILE, JSON.stringify([], null, 2));
    }
    try {
      await fs.access(AUCTION_FILE);
    } catch {
      await fs.writeFile(AUCTION_FILE, JSON.stringify({ 
        currentPlayer: null, 
        bids: [],
        status: 'idle' // idle, active, completed
      }, null, 2));
    }
  } catch (error) {
    console.error('Error setting up data directory:', error);
  }
}

// Initialize on startup
ensureDataDir();

// Helper functions
async function readPlayers() {
  try {
    const data = await fs.readFile(PLAYERS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
}

async function writePlayers(players) {
  await fs.writeFile(PLAYERS_FILE, JSON.stringify(players, null, 2));
}

async function readAuction() {
  try {
    const data = await fs.readFile(AUCTION_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return { currentPlayer: null, bids: [], status: 'idle' };
  }
}

async function writeAuction(auction) {
  await fs.writeFile(AUCTION_FILE, JSON.stringify(auction, null, 2));
}

// API Routes

// Get all players
app.get('/api/players', async (req, res) => {
  try {
    const players = await readPlayers();
    res.json(players);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch players' });
  }
});

// Add a new player
app.post('/api/players', async (req, res) => {
  try {
    const { name, role, country, basePrice, age, battingStyle, bowlingStyle } = req.body;
    
    if (!name || !role || !basePrice) {
      return res.status(400).json({ error: 'Name, role, and base price are required' });
    }

    const players = await readPlayers();
    const newPlayer = {
      id: uuidv4(),
      name,
      role,
      country: country || 'Unknown',
      basePrice: parseFloat(basePrice),
      age: age || null,
      battingStyle: battingStyle || null,
      bowlingStyle: bowlingStyle || null,
      sold: false,
      soldPrice: null,
      createdAt: new Date().toISOString()
    };

    players.push(newPlayer);
    await writePlayers(players);
    res.status(201).json(newPlayer);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add player' });
  }
});

// Delete a player
app.delete('/api/players/:id', async (req, res) => {
  try {
    const players = await readPlayers();
    const filtered = players.filter(p => p.id !== req.params.id);
    await writePlayers(filtered);
    res.json({ message: 'Player deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete player' });
  }
});

// Get auction status
app.get('/api/auction', async (req, res) => {
  try {
    const auction = await readAuction();
    res.json(auction);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch auction status' });
  }
});

// Start auction for a player
app.post('/api/auction/start', async (req, res) => {
  try {
    const { playerId } = req.body;
    const players = await readPlayers();
    const player = players.find(p => p.id === playerId);
    
    if (!player) {
      return res.status(404).json({ error: 'Player not found' });
    }

    const auction = {
      currentPlayer: player,
      bids: [],
      status: 'active',
      startTime: new Date().toISOString()
    };

    await writeAuction(auction);
    res.json(auction);
  } catch (error) {
    res.status(500).json({ error: 'Failed to start auction' });
  }
});

// Place a bid
app.post('/api/auction/bid', async (req, res) => {
  try {
    const { teamName, amount } = req.body;
    
    if (!teamName || !amount) {
      return res.status(400).json({ error: 'Team name and amount are required' });
    }

    const auction = await readAuction();
    
    if (auction.status !== 'active') {
      return res.status(400).json({ error: 'Auction is not active' });
    }

    const currentHighest = auction.bids.length > 0 
      ? Math.max(...auction.bids.map(b => b.amount))
      : auction.currentPlayer.basePrice;

    if (parseFloat(amount) <= currentHighest) {
      return res.status(400).json({ error: `Bid must be higher than ${currentHighest}` });
    }

    const newBid = {
      id: uuidv4(),
      teamName,
      amount: parseFloat(amount),
      timestamp: new Date().toISOString()
    };

    auction.bids.push(newBid);
    await writeAuction(auction);
    res.json(newBid);
  } catch (error) {
    res.status(500).json({ error: 'Failed to place bid' });
  }
});

// Complete auction for current player
app.post('/api/auction/complete', async (req, res) => {
  try {
    const auction = await readAuction();
    
    if (auction.status !== 'active') {
      return res.status(400).json({ error: 'No active auction' });
    }

    const players = await readPlayers();
    const playerIndex = players.findIndex(p => p.id === auction.currentPlayer.id);
    
    if (playerIndex !== -1) {
      const winningBid = auction.bids.length > 0 
        ? auction.bids.reduce((max, bid) => bid.amount > max.amount ? bid : max, auction.bids[0])
        : null;

      if (winningBid) {
        players[playerIndex].sold = true;
        players[playerIndex].soldPrice = winningBid.amount;
        players[playerIndex].soldTo = winningBid.teamName;
      }
      
      await writePlayers(players);
    }

    const updatedAuction = {
      currentPlayer: null,
      bids: [],
      status: 'idle'
    };

    await writeAuction(updatedAuction);
    res.json(updatedAuction);
  } catch (error) {
    res.status(500).json({ error: 'Failed to complete auction' });
  }
});

// Serve React app
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/dist/index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
