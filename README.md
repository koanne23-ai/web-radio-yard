# WEB RADIO YARD

Browser-based push-to-talk prototype for 16 crane channels.

## Run locally
- Node.js 18+
- `npm install`
- `npm start`
- Open `http://localhost:3000`

## Deploy
Create a Render **Web Service** from this repository. The included `render.yaml` contains the service settings. Microphone access requires HTTPS in browsers.

## Important limitations
- This is an early test prototype, not a safety-rated radio system.
- Anyone who can access the public URL can join a channel; there is no authentication or access control.
- Audio uses peer-to-peer WebRTC mesh with a public STUN server only. Some mobile/carrier/corporate networks may block connections; a TURN relay or SFU is needed for reliable larger-scale use.
- Keep approved site radios and emergency communication procedures as the primary communication method.
- Free hosting may sleep when idle and is not suitable for continuous operational communications.
