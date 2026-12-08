// What the Send button says about the comments in this file. Sent comments are
// "waiting" until an agent picks them up (deliveredAt), then "working" until
// it resolves them, which removes them.
export function sendStage({ comments, sending = false, autopilotRunning = false, agentWaiting = false }) {
  if (comments.some((comment) => comment.state === 'draft')) return 'send';
  const sent = comments.filter((comment) => comment.state === 'sent');
  if (!sent.length) return sending ? 'working' : null;
  // Autopilot is on them, or an agent that's waiting takes them at once.
  return sent.some((comment) => comment.deliveredAt) || autopilotRunning || agentWaiting ? 'working' : 'waiting';
}
