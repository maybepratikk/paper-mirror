import { describe, expect, it } from 'vitest';
import { sendStage, withAutopilot } from '../web/src/send-stage.js';

const sent = (deliveredAt: number | null = null) => ({ state: 'sent', deliveredAt });

describe('the Send button', () => {
  it('offers to send while there are drafts', () => {
    expect(sendStage({ comments: [{ state: 'draft' }, sent(5)] })).toBe('send');
  });

  it('says it is waiting until an agent picks the comments up', () => {
    expect(sendStage({ comments: [sent()] })).toBe('waiting');
    expect(sendStage({ comments: [sent(), sent(5)] })).toBe('working');
  });

  it('counts an agent waiting for them as picked up', () => {
    expect(sendStage({ comments: [sent()], agentWaiting: true })).toBe('working');
  });

  it('says waiting while Autopilot works on another file’s comments: it will never take these', () => {
    expect(sendStage({ comments: [sent()], autopilotRunning: true })).toBe('waiting');
  });

  it('knows which comments of this file Autopilot has, for its Cancel', () => {
    const autopilot = { state: 'sent', deliveredAt: 5, deliveredTo: 'autopilot' };
    expect(withAutopilot([sent(), autopilot])).toBe(true);
    expect(withAutopilot([sent(), { ...autopilot, deliveredTo: 'agent-mine-1' }, { ...autopilot, state: 'resolved' }])).toBe(false);
  });

  it('goes away when nothing is out', () => {
    expect(sendStage({ comments: [] })).toBeNull();
    expect(sendStage({ comments: [], sending: true })).toBe('working');
  });
});
