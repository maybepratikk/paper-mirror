import { useEffect, useRef, useState } from 'react';
import { serverMessageSchema, type ServerMessage } from '@paper-mirror/protocol';
type State = 'joining'|'pending'|'connecting'|'live'|'reconnecting'|'ended'|'error';

export function Viewer() {
  const [state,setState]=useState<State>('joining'); const [message,setMessage]=useState('Joining session…'); const [scale,setScale]=useState(1); const [offset,setOffset]=useState({x:0,y:0});
  const video=useRef<HTMLVideoElement>(null); const socket=useRef<WebSocket|null>(null); const peer=useRef<RTCPeerConnection|null>(null); const peerId=useRef(''); const queued=useRef<RTCIceCandidateInit[]>([]); const retry=useRef(0); const retryTimer=useRef(0); const gesture=useRef<{x:number;y:number;offsetX:number;offsetY:number}|null>(null);
  const token=location.hash.slice(1); useEffect(()=>{ history.replaceState(null,'',location.pathname); },[]);

  useEffect(()=>{
    if(!('RTCPeerConnection' in window)||!('WebSocket' in window)){setState('error');setMessage('This browser does not support the WebRTC features Paper Mirror needs. Try current Safari or Chrome.');return;}
    if(!token){setState('ended');setMessage('This session link is incomplete or expired. Ask the host for a new QR code.');return;}
    let cancelled=false; let terminal=false; let credential=token;
    const connect=()=>{
      if(cancelled)return; setState(retry.current?'reconnecting':'joining'); setMessage(retry.current?'Reconnecting…':'Joining session…');
      const ws=new WebSocket(`ws://${location.host}/signal`); socket.current=ws;
      ws.onopen=()=>ws.send(JSON.stringify({v:1,type:'join',token:credential,label:deviceLabel()}));
      ws.onmessage=async(event)=>{let value:unknown;try{value=JSON.parse(event.data)}catch{return}const parsed=serverMessageSchema.safeParse(value);if(!parsed.success)return;await onMessage(parsed.data,ws);};
      ws.onclose=()=>{if(cancelled||terminal)return;peer.current?.close();peer.current=null;if(retry.current<5){const delay=Math.min(8000,1000*2**retry.current++);setState('reconnecting');setMessage(`Connection lost. Retrying in ${Math.round(delay/1000)}s…`);retryTimer.current=window.setTimeout(connect,delay);}else{setState('error');setMessage('Could not reconnect. Check Wi-Fi and ask the host to restart sharing.');}};
    };
    const onMessage=async(msg:ServerMessage,ws:WebSocket)=>{
      if(msg.type==='pending'){peerId.current=msg.peerId;setState('pending');setMessage('Waiting for host approval…');}
      if(msg.type==='approved'){peerId.current=msg.peerId;credential=msg.reconnectToken;setState('connecting');setMessage('Approved. Connecting…');}
      if(msg.type==='rejected'){terminal=true;setState('ended');setMessage(msg.code==='viewer-limit'?'Another viewer is already connected.':'The host rejected this request or the session expired.');ws.close();}
      if(msg.type==='ended'){terminal=true;setState('ended');setMessage('The host stopped sharing.');ws.close();}
      if(msg.type==='error'&&msg.code!=='not-approved'){setState('error');setMessage('The session could not continue. Ask the host to start a new session.');}
      if(msg.type==='offer'&&msg.peerId===peerId.current){await receiveOffer(msg.sdp,ws);}
      if(msg.type==='ice'&&msg.peerId===peerId.current&&peer.current){const candidate={candidate:msg.candidate,sdpMid:msg.sdpMid,sdpMLineIndex:msg.sdpMLineIndex};if(peer.current.remoteDescription)await peer.current.addIceCandidate(candidate);else queued.current.push(candidate);}
      if(msg.type==='ping')ws.send(JSON.stringify({v:1,type:'pong',peerId:msg.peerId}));
    };
    const receiveOffer=async(sdp:string,ws:WebSocket)=>{
      peer.current?.close();const pc=new RTCPeerConnection({iceServers:[],bundlePolicy:'max-bundle'});peer.current=pc;
      pc.addTransceiver('video',{direction:'recvonly'});pc.ontrack=(event)=>{if(video.current){video.current.srcObject=event.streams[0]??new MediaStream([event.track]);void video.current.play();}retry.current=0;setState('live');setMessage('Live');};
      pc.onicecandidate=(event)=>{if(event.candidate&&ws.readyState===WebSocket.OPEN)ws.send(JSON.stringify({v:1,type:'ice',peerId:peerId.current,candidate:event.candidate.candidate,sdpMid:event.candidate.sdpMid,sdpMLineIndex:event.candidate.sdpMLineIndex}));};
      pc.onconnectionstatechange=()=>{if(pc.connectionState==='failed'||pc.connectionState==='disconnected'){setState('reconnecting');setMessage('Media connection interrupted…');}};
      await pc.setRemoteDescription({type:'offer',sdp});for(const c of queued.current)await pc.addIceCandidate(c);queued.current=[];const answer=await pc.createAnswer();await pc.setLocalDescription(answer);ws.send(JSON.stringify({v:1,type:'answer',peerId:peerId.current,sdp:answer.sdp}));
    };
    connect();return()=>{cancelled=true;clearTimeout(retryTimer.current);socket.current?.close();peer.current?.close();};
  },[token]);

  const wheel=(e:React.WheelEvent)=>{e.preventDefault();setScale(v=>Math.min(4,Math.max(1,v-e.deltaY*.002)));};
  const pointer=(e:React.PointerEvent)=>{if(e.type==='pointerdown'){gesture.current={x:e.clientX,y:e.clientY,offsetX:offset.x,offsetY:offset.y};e.currentTarget.setPointerCapture(e.pointerId);}if(e.type==='pointermove'&&gesture.current&&scale>1)setOffset({x:gesture.current.offsetX+e.clientX-gesture.current.x,y:gesture.current.offsetY+e.clientY-gesture.current.y});if(e.type==='pointerup')gesture.current=null;};
  const reset=()=>{setScale(1);setOffset({x:0,y:0});};
  return <main onWheel={wheel} onPointerDown={pointer} onPointerMove={pointer} onPointerUp={pointer}>
    <video ref={video} muted playsInline autoPlay style={{transform:`translate(${offset.x}px,${offset.y}px) scale(${scale})`}}/>
    {state!=='live'&&<div className="center"><div className={`pulse ${state==='ended'||state==='error'?'stopped':''}`}/><h1>Paper Mirror</h1><p>{message}</p></div>}
    <div className="status"><span className={`dot ${state}`}/>{message}</div>
    {state==='live'&&<div className="tools"><button onClick={reset} aria-label="Fit design to screen">Fit</button><button onClick={()=>document.documentElement.requestFullscreen?.()} aria-label="Enter fullscreen">Fullscreen</button></div>}
  </main>;
}
function deviceLabel(){const platform=navigator.platform||'Mobile browser';const browser=/CriOS|Chrome/.test(navigator.userAgent)?'Chrome':/Safari/.test(navigator.userAgent)?'Safari':'Browser';return `${platform} · ${browser}`.slice(0,80);}
