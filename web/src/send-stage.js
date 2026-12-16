// What the Send button says about the comments in this file. Sent comments are
// "waiting" until an agent or Autopilot picks them up (deliveredAt: Autopilot
// has what it's handed at once), then "working" until it resolves them, which
// removes them. Autopilot at work on another file's comments says nothing
// about these: it never takes comments that were waiting already.
export function sendStage({ comments, sending = false, agentWaiting = false }) {
  if (comments.some((comment) => comment.state === 'draft')) return 'send';
  const sent = comments.filter((comment) => comment.state === 'sent');
  if (!sent.length) return sending ? 'working' : null;
  // An agent has them, or one that's waiting takes them at once.
  return sent.some((comment) => comment.deliveredAt) || agentWaiting ? 'working' : 'waiting';
}

// Whether Autopilot has comments of this file: then its Cancel stops it.
export const withAutopilot = (comments) => comments.some((comment) => comment.state === 'sent' && comment.deliveredAt && comment.deliveredTo === 'autopilot');
