# Cricket Player Auction Website

A modern, elegant cricket player auction website with player management and live auction functionality.

## Features

- **Player Management**: Add, view, and delete players with detailed information
- **Live Auction**: Real-time bidding interface with bidding history
- **Clean UI**: Modern, responsive design with Tailwind CSS
- **Real-time Updates**: Automatic polling for live auction updates

## Tech Stack

- **Frontend**: React, Vite, Tailwind CSS, React Router
- **Backend**: Node.js, Express
- **Data Storage**: JSON files (easily upgradeable to database)

## Installation

1. Install dependencies:
```bash
npm run install-all
```

2. Start the development server:
```bash
npm run dev
```

This will start:
- Backend server on `http://localhost:5000`
- Frontend development server on `http://localhost:3000`

## Usage

1. **Add Players**: Navigate to the Players page and click "Add Player" to add players to the database
2. **Start Auction**: Go to the Live Auction page, select a player, and click "Start Auction"
3. **Place Bids**: Enter your team name and bid amount to participate in the auction
4. **Complete Auction**: Click "Complete Auction" when done to finalize the sale

## Project Structure

```
cricket-player-auction/
├── client/          # React frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── PlayerManagement.jsx
│   │   │   └── LiveAuction.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
├── server/          # Express backend
│   ├── data/        # JSON data files (created automatically)
│   └── index.js
└── package.json
```

## API Endpoints

- `GET /api/players` - Get all players
- `POST /api/players` - Add a new player
- `DELETE /api/players/:id` - Delete a player
- `GET /api/auction` - Get auction status
- `POST /api/auction/start` - Start auction for a player
- `POST /api/auction/bid` - Place a bid
- `POST /api/auction/complete` - Complete current auction
