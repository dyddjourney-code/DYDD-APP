/** Gathering Guide v1 API contract. IDs are opaque; identity always comes from verified auth. */
export type GatheringActor = {id:string;email:string;name:string};
export type GatheringRole = 'leader'|'co-leader'|'member';
export type GatheringSchedule = {frequency:'weekly'|'fortnightly'|'monthly';startDate:string;time:string;timezone:string;durationMinutes:number};
export type GatheringMember = {id:string;userId:string|null;email:string;name:string;role:GatheringRole;status:'invited'|'accepted'|'removed';reminders:boolean;expiresAt:string;tokenHash?:string;acceptedAt?:string};
export type GatheringStudy = {id:string;title:string;reference:string;notes:string;completed:boolean};
export type GatheringMeeting = {id:string;date:string;startsAt:string;endsAt:string;skipped:boolean;location:string;notes:string;studyId:string|null};
export type GatheringResponsibility = {id:string;meetingId:string;title:string;memberId:string;status:'offered'|'accepted'|'declined'};
export type GatheringPrayer = {id:string;authorId:string;text:string;visibility:'group'|'leaders';answered:boolean;comments:{id:string;authorId:string;text:string;createdAt:string}[];createdAt:string};
export type GatheringTemplates = {inviteSubject:string;inviteBody:string;reminderSubject:string;reminderBody:string};
export type GatheringCareNeed = {memberId:string;needed:boolean;notes:string};
export type GatheringGroup = {id:string;ownerId:string;name:string;description:string;location:string;schedule:GatheringSchedule;members:GatheringMember[];meetings:GatheringMeeting[];studyPlan:GatheringStudy[];responsibilities:GatheringResponsibility[];prayers:GatheringPrayer[];rsvps:{meetingId:string;memberId:string;response:'yes'|'no'|'maybe'}[];attendance:{meetingId:string;memberId:string;present:boolean}[];childcare:{enabled:boolean;notes:string};careNeeds:GatheringCareNeed[];templates:GatheringTemplates;revision:number;createdAt:string;updatedAt:string};
export type GatheringGroupView = Omit<GatheringGroup,'childcare'|'careNeeds'> & {role:GatheringRole;childcare?:GatheringGroup['childcare'];careNeeds?:GatheringCareNeed[];myCareNeed?:GatheringCareNeed};
export type GatheringState = {user:GatheringActor;groups:GatheringGroupView[];delivery:{enabled:boolean;reason:string};result?:Record<string,unknown>};
export type GatheringAction = 'create_group'|'update_group'|'invite_member'|'accept_invite'|'remove_member'|'set_role'|'save_meeting'|'save_study'|'rsvp'|'attendance'|'offer_responsibility'|'respond_responsibility'|'add_prayer'|'comment_prayer'|'answer_prayer'|'save_childcare'|'save_care_need'|'set_reminders'|'preview_messages'|'send_messages';
