# पहले कौन? — Fastest Finger First

A live Hindi nostalgia quiz for a family gathering. Built with Node.js, Express and Socket.IO.

## Game flow
- Host signs in with a fixed PIN configured through `HOST_PIN`.
- Host creates a room and opens the separate TV display page.
- Participants scan the QR code or open the join link and compete individually.
- The quiz contains 15 moderately challenging Hindi film, song and TV nostalgia questions.
- Every question has a 20-second server-side timer. Players can submit one answer per question.
- Every correct answer earns that player one point. The answer choices are shuffled for every question, so the correct answer is not fixed to option A. Wrong answers do not earn points.
- When 20 seconds expire, answers lock and the correct option plus explanation are revealed automatically.
- After the final question, the screen shows the individual leaderboard and top three.
- Questions and answer options are shuffled for every new game and whenever the host resets. Disconnected players are removed immediately and can rejoin with the same name; new players may also join before the game finishes. The server synchronizes the countdown and holds a short start buffer so connected screens receive the question before the 20-second clock begins. Reset keeps the joined players, clears all scores and returns to the lobby.
- Optional original synthesized quiz-show sounds play at question start, during the final five seconds and on answer reveal. They are not the official KBC audio; each device must enable sound once because browsers block autoplay.

## Run locally
Requires Node.js 18 or newer.

```bash
npm install
```

macOS/Linux:
```bash
HOST_PIN=4826 PUBLIC_URL=http://192.168.1.25:3000 npm start
```

Windows PowerShell:
```powershell
$env:HOST_PIN="4826"
$env:PUBLIC_URL="http://192.168.1.25:3000"
npm start
```

Open `http://localhost:3000` on the host laptop. The host PIN is the value assigned to `HOST_PIN`.

## Event setup
1. Host laptop: open `http://localhost:3000` and choose **नया गेम बनाएँ**.
2. Enter the host PIN and create the room.
3. Open **TV डिस्प्ले** in a second tab/window and project that page to the TV.
4. Participants scan the QR code on the TV. If they are on the same Wi-Fi, use the laptop's LAN IP instead of `localhost` in the join URL; for remote participants, deploy the app to a public HTTPS host.

## Deployment notes
- The app requires a Node host that supports persistent WebSocket connections (for example, a suitable Render, Railway, Fly.io or VPS service).
- Set `HOST_PIN` as a server environment variable. Do not put it in frontend code or commit it to source control.
- Rooms and scores are held in memory and are lost if the server restarts.
- Use HTTPS for a public event deployment.


### Player reconnect recovery
- Each participant receives a browser-stored session token tied to their room and name.
- Temporary Socket.IO disconnects mark the player offline but preserve their score and submitted-answer state.
- On reconnection, page visibility return, or page reload through the join URL, the same player session is restored and the latest server game state is loaded.
- A player who already submitted an answer cannot submit a second answer for the same attempt after reconnecting.
- Room state is still held in server memory; a Render service restart or room deletion ends the session.
