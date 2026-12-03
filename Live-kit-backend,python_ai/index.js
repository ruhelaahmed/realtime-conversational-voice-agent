const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { AccessToken, VideoGrant } = require('livekit-server-sdk');

dotenv.config();

const app = express();
const port = process.env.PORT || 3011;

// Environment variables
const API_KEY = process.env.LIVEKIT_API_KEY;
const API_SECRET = process.env.LIVEKIT_API_SECRET;
const LIVEKIT_URL = process.env.LIVEKIT_URL;

app.use(cors());
app.use(express.json());

// Function to create participant token
async function createParticipantToken(userInfo, roomName) {
  const at = new AccessToken(API_KEY, API_SECRET, {
    ...userInfo,
    ttl: '15m',
  });

  const grant = {
    room: roomName,
    roomJoin: true,
    canPublish: true,
    canPublishData: true,
    canSubscribe: true,
  };

  at.addGrant(grant);
  return await at.toJwt();
}

app.get("/", (req, res) => {
  res.json({ message: "Hello From server " });
});

// API endpoint to get connection details
app.get('/api/connection-details', async (req, res) => {
  try {
    if (!LIVEKIT_URL || !API_KEY || !API_SECRET) {
      throw new Error('Missing required environment variables');
    }

    const participantIdentity = `voice_assistant_user_${Math.floor(Math.random() * 10_000)}`;
    const roomName = `voice_assistant_room_${Math.floor(Math.random() * 10_000)}`;
    
    const participantToken = await createParticipantToken(
      { identity: participantIdentity },
      roomName
    );

    const data = {
      serverUrl: LIVEKIT_URL,
      roomName,
      participantToken,
      participantName: participantIdentity,
    };

    res.json(data);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to generate connection details' });
  }
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
}); 