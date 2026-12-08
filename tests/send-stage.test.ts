import { describe, expect, it } from 'vitest';
import { sendStage } from '../web/src/send-stage.js';

const sent = (deliveredAt: number | null = null) => ({ state: 'sent', deliveredAt });

describe('the Send button', () => {
  it('offers to send while there are drafts', () => {
    expect(sendStage({ comments: [{ state: 'draft' }, sent(5)] })).toBe('send');
  });

  it('says it is waiting until an agent picks the comments up', () => {
    expect(sendStage({ comments: [sent()] })).toBe('waiting');
    expect(sendStage({ comments: [sent(), sent(5)] })).toBe('working');
  });

  it('counts Autopilot at work, or an agent waiting for them, as picked up', () => {
    expect(sendStage({ comments: [sent()], autopilotRunning: true })).toBe('working');
    expect(sendStage({ comments: [sent()], agentWaiting: true })).toBe('working');
  });

  it('goes away when nothing is out', () => {
    expect(sendStage({ comments: [] })).toBeNull();
    expect(sendStage({ comments: [], sending: true })).toBe('working');
  });
});
