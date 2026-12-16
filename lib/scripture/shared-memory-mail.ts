import 'server-only';
import {enqueue} from '@/lib/lifecycle/store';
import type {SendEmailInput, SendEmailResult} from '@/lib/email/resend';

export type MemoryMailContext = {
 type: 'scripture_memory'; challengeId: string; memberId: string; ownerId: string;
 revision: number; invitationRevision: number; kind: 'invitation' | 'reminder'; expiresAt: string;
};
export type MemoryMailInput = SendEmailInput & {deliveryContext: MemoryMailContext};
export type MemoryMailResult = SendEmailResult & {queued?: boolean};
/** Queue only. The lifecycle worker owns leases, provider retries and delivery telemetry. */
export async function queueMemoryEmail(input: MemoryMailInput): Promise<MemoryMailResult> {
 const {deliveryContext, ...senderInput} = input;
 if (!input.idempotencyKey) throw Error('Memory mail needs a stable business-event key.');
 await enqueue({event_key: 'application:' + input.idempotencyKey, template_id: deliveryContext.kind === 'invitation' ? 'memory-card-invitation' : 'memory-card-reminder', category: 'service', email: input.to, subject: input.subject, body: input.text, scheduled_at: new Date().toISOString(), expires_at: deliveryContext.expiresAt, context: {kind: 'application', deliveryContext, senderInput, deliveryKey: input.idempotencyKey}});
 return {sent: false, skipped: false, queued: true, message: 'Queued for lifecycle eligibility checks; not yet sent.'};
}
