import { ForbiddenException } from '@nestjs/common';
import { SafeguardService } from './safeguard.service';

describe('SafeguardService', () => {
  const service = new SafeguardService();

  it('blocks self-approval (BR-005)', () => {
    expect(() => service.assertNoSelfApproval('user-1', 'user-1', 'verification')).toThrow(ForbiddenException);
  });

  it('allows independent reviewer approval', () => {
    expect(() => service.assertNoSelfApproval('user-2', 'user-1', 'verification')).not.toThrow();
  });

  it('blocks minors from authority actions (BR-010)', () => {
    expect(() => service.assertAdultForAuthority(true, 'approve_connection')).toThrow(ForbiddenException);
  });

  it('defaults Circle visibility to private (BR-001)', () => {
    expect(service.resolveDefaultVisibility(undefined)).toBe('private');
    expect(service.resolveDefaultVisibility('discoverable')).toBe('discoverable');
  });
});
