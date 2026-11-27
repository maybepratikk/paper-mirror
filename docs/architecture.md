# Architecture

Paper Mirror has no Paper API dependency. The Electron renderer asks macOS for an explicitly selected window, previews the returned video track, and creates a 30 fps canvas-derived track. The canvas is capped at a 1080-pixel long edge and draws only the selected normalized crop, so uncropped pixels are not placed on the outbound track.

The Electron main process binds an HTTP/WebSocket server to one user-selected RFC1918 IPv4 interface. Session and reconnect credentials are 256-bit random values. The viewer receives its initial credential in the URL fragment, sends it only in the first signaling message, and removes the fragment from browser history. The main process validates messages with Zod, checks Origin, caps message size, rate-limits connection attempts, and allows one viewer.

The host must approve a viewer before SDP or ICE is relayed. WebRTC sends video directly over DTLS-SRTP with no STUN or TURN. The remote viewer has no data channel and the host sends video only, so touch and keyboard input cannot reach Paper.

On stop, capture tracks, canvas tracks, the peer connection, sockets, server, and credentials are terminated. No screenshots, recordings, telemetry, or media are persisted.

## Security boundary

Electron renderers use context isolation, sandboxing, no Node integration, narrow typed IPC, sender validation, navigation blocking, and restrictive CSPs. The viewer server is trusted-LAN only. Plain HTTP/WS signaling is vulnerable to an active local-network attacker even though WebRTC media is encrypted; it must not be exposed publicly.
