import { useCallback, useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { PROTOCOL_VERSION, type CropRect, type ServerMessage } from '@paper-mirror/protocol';
import { cropPixels, normalizeCrop } from '@paper-mirror/shared';

type HostState = 'idle' | 'selecting' | 'preview' | 'sharing' | 'stopping';
type Network = { name: string; address: string };

export function App() {
  const [state, setState] = useState<HostState>('idle');
  const [networks, setNetworks] = useState<Network[]>([]); const [network, setNetwork] = useState('');
  const [url, setUrl] = useState(''); const [qr, setQr] = useState(''); const [crop, setCrop] = useState<CropRect | null>(null);
  const [pending, setPending] = useState<{ peerId: string; label: string } | null>(null); const [status, setStatus] = useState('Not sharing');
  const [error, setError] = useState(''); const [warning, setWarning] = useState('');
  const preview = useRef<HTMLVideoElement>(null); const overlay = useRef<HTMLDivElement>(null); const source = useRef<MediaStream | null>(null);
  const outbound = useRef<MediaStream | null>(null); const canvas = useRef<HTMLCanvasElement | null>(null); const animation = useRef(0);
  const peer = useRef<RTCPeerConnection | null>(null); const activePeerId = useRef(''); const iceQueue = useRef<RTCIceCandidateInit[]>([]); const startPoint = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => { void window.paperMirror.listNetworks().then((items) => { setNetworks(items); if (items[0]) setNetwork(items[0].address); }); }, []);

  const buildOutbound = useCallback((rect: CropRect | null) => {
    if (!source.current || !preview.current) return null;
    if (animation.current) cancelAnimationFrame(animation.current); outbound.current?.getTracks().forEach((t) => t.stop());
    const video = preview.current; const sourceWidth = video.videoWidth; const sourceHeight = video.videoHeight;
    const area = rect ? cropPixels(rect, sourceWidth, sourceHeight) : { sx: 0, sy: 0, sw: sourceWidth, sh: sourceHeight };
    const scale = Math.min(1, 1080 / Math.max(area.sw, area.sh)); const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(area.sw * scale)); c.height = Math.max(1, Math.round(area.sh * scale)); canvas.current = c;
    const context = c.getContext('2d', { alpha: false })!; const draw = () => { if (video.readyState >= 2) context.drawImage(video, area.sx, area.sy, area.sw, area.sh, 0, 0, c.width, c.height); animation.current = requestAnimationFrame(draw); }; draw();
    outbound.current = c.captureStream(30); return outbound.current;
  }, []);

  const selectWindow = async () => {
    setError(''); setState('selecting');
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: { ideal: 30, max: 30 }, width: { max: 1920 }, height: { max: 1080 } }, audio: false });
      source.current = stream; const track = stream.getVideoTracks()[0]!; track.addEventListener('ended', () => { setError('The shared Paper window was closed or sharing ended.'); void stopAll(); }, { once: true });
      if (preview.current) { preview.current.srcObject = stream; await preview.current.play(); }
      setState('preview'); setStatus('Window selected');
    } catch (reason) { setState('idle'); setError(reason instanceof DOMException && reason.name === 'NotAllowedError' ? 'Screen Recording permission or window selection was denied. Enable Paper Mirror in System Settings → Privacy & Security → Screen & System Audio Recording, then try again.' : 'Could not capture the selected window.'); }
  };

  const startSession = async () => {
    if (!network || !source.current) return; setError('');
    try { buildOutbound(crop); const session = await window.paperMirror.startSession(network); setUrl(session.url); setQr(await QRCode.toDataURL(session.url, { margin: 1, width: 220, color: { dark: '#171815', light: '#ffffff' } })); setState('sharing'); setStatus('Waiting for viewer'); }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not start the LAN session.'); }
  };

  const stopPeer = () => { peer.current?.close(); peer.current = null; activePeerId.current = ''; iceQueue.current = []; };
  const stopAll = async () => {
    setState('stopping'); stopPeer(); if (animation.current) cancelAnimationFrame(animation.current); outbound.current?.getTracks().forEach((t) => t.stop()); source.current?.getTracks().forEach((t) => t.stop()); outbound.current = null; source.current = null; setCrop(null); setPending(null); setUrl(''); setQr('');
    try { await window.paperMirror.stopSession(); } finally { if (preview.current) preview.current.srcObject = null; setState('idle'); setStatus('Not sharing'); }
  };

  const approve = async () => {
    if (!pending || !outbound.current) return; const id = pending.peerId; activePeerId.current = id; setPending(null); window.paperMirror.sendSignal({ v: 1, type: 'approve', peerId: id });
    const pc = new RTCPeerConnection({ iceServers: [], bundlePolicy: 'max-bundle' }); peer.current = pc; outbound.current.getTracks().forEach((track) => pc.addTrack(track, outbound.current!));
    pc.onicecandidate = (event) => { if (event.candidate) window.paperMirror.sendSignal({ v: 1, type: 'ice', peerId: id, candidate: event.candidate.candidate, sdpMid: event.candidate.sdpMid, sdpMLineIndex: event.candidate.sdpMLineIndex }); };
    pc.onconnectionstatechange = () => { const s = pc.connectionState; setStatus(s === 'connected' ? 'Viewer connected' : s === 'failed' ? 'Connection failed' : s === 'disconnected' ? 'Viewer reconnecting' : 'Connecting viewer'); if (s === 'failed') stopPeer(); };
    const offer = await pc.createOffer(); await pc.setLocalDescription(offer); const sender = pc.getSenders().find((s) => s.track?.kind === 'video'); if (sender) { const params = sender.getParameters(); params.encodings = [{ ...(params.encodings[0] ?? {}), maxBitrate: 4_000_000, maxFramerate: 30 }]; await sender.setParameters(params).catch(() => undefined); }
    window.paperMirror.sendSignal({ v: 1, type: 'offer', peerId: id, sdp: offer.sdp! }); setStatus('Connecting viewer');
  };

  useEffect(() => window.paperMirror.onSignal(async (message: ServerMessage) => {
    if (message.type === 'viewer-request') { if (peer.current) window.paperMirror.sendSignal({ v: 1, type: 'reject', peerId: message.peerId }); else { setPending({ peerId: message.peerId, label: message.label }); setStatus('Approval required'); } }
    if (message.type === 'viewer-left' && message.peerId === activePeerId.current) { stopPeer(); setStatus('Viewer disconnected'); }
    if (message.type === 'answer' && peer.current && message.peerId === activePeerId.current) { await peer.current.setRemoteDescription({ type: 'answer', sdp: message.sdp }); for (const candidate of iceQueue.current) await peer.current.addIceCandidate(candidate); iceQueue.current = []; }
    if (message.type === 'ice' && peer.current && message.peerId === activePeerId.current) { const candidate = { candidate: message.candidate, sdpMid: message.sdpMid, sdpMLineIndex: message.sdpMLineIndex }; if (peer.current.remoteDescription) await peer.current.addIceCandidate(candidate); else iceQueue.current.push(candidate); }
  }), []);

  const cropPointer = (event: React.PointerEvent) => {
    if (state !== 'preview' || !overlay.current) return; const bounds = overlay.current.getBoundingClientRect();
    if (event.type === 'pointerdown') { startPoint.current = { x: event.clientX - bounds.left, y: event.clientY - bounds.top }; overlay.current.setPointerCapture(event.pointerId); }
    if (event.type === 'pointerup' && startPoint.current) { const rect = normalizeCrop(startPoint.current.x, startPoint.current.y, event.clientX - bounds.left, event.clientY - bounds.top, bounds.width, bounds.height); startPoint.current = null; if (rect.width > .03 && rect.height > .03) setCrop(rect); }
  };

  return <main>
    <header><div className="mark">P</div><div><h1>Paper Mirror</h1><p>Live Paper window preview on your phone</p></div><span className={`state state-${state}`}>{status}</span></header>
    {error && <div className="notice error" role="alert">{error}</div>}{warning && <div className="notice">{warning}</div>}
    <section className="preview-card"><div className="preview-stage">
      <video ref={preview} muted playsInline />
      <div ref={overlay} className={`crop-overlay ${state === 'preview' ? 'editable' : ''}`} onPointerDown={cropPointer} onPointerUp={cropPointer}>
        {crop && <div className="crop-box" style={{ left: `${crop.x * 100}%`, top: `${crop.y * 100}%`, width: `${crop.width * 100}%`, height: `${crop.height * 100}%` }} />}
        {state === 'idle' && <div className="empty"><span>Open Paper first</span><small>You’ll choose its window using the macOS picker.</small></div>}
      </div>
    </div>
    <div className="preview-controls"><span>{crop ? 'Crop active — only this region will be sent' : state === 'preview' ? 'Drag on the preview to crop (optional)' : 'No window selected'}</span>{crop && state === 'preview' && <button className="text-button" onClick={() => setCrop(null)}>Reset crop</button>}</div></section>
    {state === 'idle' && <button className="primary wide" onClick={selectWindow}>Start mirroring</button>}
    {state === 'preview' && <section className="setup"><label>Network<select value={network} onChange={(e) => setNetwork(e.target.value)}>{networks.map((n) => <option key={`${n.name}-${n.address}`} value={n.address}>{n.name} · {n.address}</option>)}</select></label><div className="actions"><button className="secondary" onClick={stopAll}>Cancel</button><button className="primary" disabled={!network} onClick={startSession}>Start session</button></div>{!networks.length && <p className="hint">Connect this Mac to a private Wi-Fi network. VPN and public interfaces are not shown.</p>}</section>}
    {state === 'sharing' && <section className="session"><div className="pair"><img src={qr} alt="QR code for viewer URL"/><div><h2>Scan to view</h2><p>Use the phone on the same trusted Wi-Fi network.</p><div className="copy-row"><code>{url.replace(/#.+$/, '#••••••')}</code><button onClick={() => navigator.clipboard.writeText(url)}>Copy link</button></div></div></div><div className="security">Trusted LAN only. Signaling uses plain HTTP/WS and is not protected from an active network attacker.</div><button className="danger wide" onClick={stopAll}>Stop sharing</button></section>}
    {pending && <div className="dialog-backdrop"><div className="dialog" role="dialog" aria-modal="true"><h2>Allow this viewer?</h2><p><strong>{pending.label}</strong> wants to see your Paper window.</p><div className="actions"><button className="secondary" onClick={() => { window.paperMirror.sendSignal({ v: PROTOCOL_VERSION, type: 'reject', peerId: pending.peerId }); setPending(null); }}>Reject</button><button className="primary" onClick={approve}>Approve</button></div></div></div>}
  </main>;
}
