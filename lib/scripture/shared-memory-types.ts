/** Public account-backed Scripture Memory API. IDs are identifiers, never authorization tokens. */
export type MemoryCard = { id: string; topic: string; subtopic: string; text: string; reference: string; translation: string };
export type MemoryTopicSet = { id: string; ownerId: string; name: string; cards: MemoryCard[]; revision: number; updatedAt: string };
export type MemoryMember = { id: string; userId: string | null; name: string; email: string; status: 'invited' | 'accepted' | 'declined' | 'removed'; acceptedAt: string | null; invitationRevision?: number; reminders?: boolean };
export type MemoryTemplates = { inviteSubject: string; inviteBody: string; reminderSubject: string; reminderBody: string };
export type MemoryAttempt = { id: string; cardId: string; subjectId: string; actorId: string; mode: 'ordered' | 'partner'; percent: number; correct: boolean; createdAt: string };
export type MemoryLeaderboardRow = { userId: string; name: string; completed: number; total: number; percent: number; attempts: number; averageRecall: number };
export type MemoryDelivery = { enabled: boolean; reason: string };
export type MemoryChallenge = { id: string; ownerId: string; name: string; startsAt: string; endsAt: string; setIds: string[]; setSnapshots: Array<{id: string; name: string; cards: MemoryCard[]}>; cards: MemoryCard[]; members: MemoryMember[]; templates: MemoryTemplates; revision: number; createdAt: string; updatedAt: string; role: 'owner' | 'member' | 'invited'; attempts: MemoryAttempt[]; leaderboard: MemoryLeaderboardRow[] };
export type MemoryUser = { id: string; email: string; name: string };
export type SharedMemoryState = { user: MemoryUser; sets: MemoryTopicSet[]; challenges: MemoryChallenge[]; delivery: MemoryDelivery };
export type SharedMemoryAction =
 | { action: 'save_set'; set: { id?: string; name: string; cards: Array<Omit<MemoryCard, 'id'> & {id?: string}>; revision: number } }
 | { action: 'delete_set'; setId: string; revision: number }
 | { action: 'create_challenge'; name: string; setIds: string[]; cardIds?: string[]; startsAt: string; endsAt: string; members: Array<{name: string; email: string}>; templates?: MemoryTemplates }
 | { action: 'update_challenge'; challengeId: string; revision: number; name: string; startsAt: string; endsAt: string; templates: MemoryTemplates }
 | { action: 'invite_members'; challengeId: string; members: Array<{name: string; email: string}> }
 | { action: 'remove_member'; challengeId: string; memberId: string }
 | { action: 'set_reminders'; challengeId: string; enabled: boolean }
 | { action: 'accept_invite' | 'decline_invite'; challengeId: string }
 | { action: 'ordered_recall'; challengeId: string; cardId: string; answer: string; requestId: string }
 | { action: 'grade_partner'; challengeId: string; cardId: string; subjectId: string; correct: boolean; requestId: string }
 | { action: 'send_invites' | 'send_reminders'; challengeId: string; memberIds: string[]; requestId: string; revision?: number; dryRun?: boolean };
/** Every successful POST returns refreshed state plus action-specific result. Failed actions use {error}. */
export type SharedMemoryResponse = SharedMemoryState & { result?: Record<string, unknown> };
