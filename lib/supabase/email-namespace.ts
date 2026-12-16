/** Sandbox2 shares domain data, never delivery queues, with Sandbox1. */
const tables: Record<string,string> = {
  "dydd_lifecycle_settings": "dydd_s2_lifecycle_settings",
  "dydd_lifecycle_events": "dydd_s2_lifecycle_events",
  "dydd_lifecycle_jobs": "dydd_s2_lifecycle_jobs",
  "dydd_email_messages": "dydd_s2_email_messages",
  "dydd_email_events": "dydd_s2_email_events",
  "dydd_waypoints": "dydd_s2_waypoints",
  "dydd_waypoint_releases": "dydd_s2_waypoint_releases",
  "dydd_waypoint_subscriptions": "dydd_s2_waypoint_subscriptions",
  "dydd_waypoint_confirmations": "dydd_s2_waypoint_confirmations",
  "dydd_waypoint_delivery_jobs": "dydd_s2_waypoint_delivery_jobs",
  "dydd_waypoint_unsubscribe_tokens": "dydd_s2_waypoint_unsubscribe_tokens",
  "dydd_waypoint_personalization": "dydd_s2_waypoint_personalization",
  "dydd_waypoint_social_plans": "dydd_s2_waypoint_social_plans"
};
const functions: Record<string,string> = {
  "dydd_record_email_event": "dydd_record_email_event_s2",
  "dydd_accept_email_message": "dydd_accept_email_message_s2",
  "dydd_claim_lifecycle_jobs": "dydd_claim_lifecycle_jobs_s2",
  "dydd_issue_circle_invitation": "dydd_issue_circle_invitation_s2",
  "dydd_request_waypoint_confirmation": "dydd_request_waypoint_confirmation_s2",
  "dydd_authorize_lifecycle_send": "dydd_authorize_lifecycle_send_s2",
  "dydd_publish_circle_announcement": "dydd_publish_circle_announcement_s2",
  "dydd_queue_circle_leader_messages": "dydd_queue_circle_leader_messages_s2",
  "dydd_set_circle_message_excluded": "dydd_set_circle_message_excluded_s2",
  "dydd_queue_circle_member_messages": "dydd_queue_circle_member_messages_s2",
  "dydd_finalize_circle_campaign": "dydd_finalize_circle_campaign_s2",
  "dydd_set_circle_campaign_paused": "dydd_set_circle_campaign_paused_s2",
  "dydd_confirm_waypoint_subscription": "dydd_confirm_waypoint_subscription_s2",
  "dydd_claim_waypoint_jobs": "dydd_claim_waypoint_jobs_s2",
  "dydd_authorize_waypoint_send": "dydd_authorize_waypoint_send_s2"
};
export function isolateSandbox2Email<T extends {from:Function;rpc:Function}>(client:T):T {
 const from=client.from.bind(client),rpc=client.rpc.bind(client);
 client.from=((name:string,...args:unknown[])=>from(tables[name]||name,...args)) as T['from'];
 client.rpc=((name:string,...args:unknown[])=>rpc(functions[name]||name,...args)) as T['rpc'];
 return client;
}
