export const roleCapabilities={owner:['read','calls','setup','publishers','finance','settings','team','developers','commerce','ownership'],admin:['read','calls','setup','publishers','finance','settings','team','developers'],manager:['read','calls','setup','publishers'],analyst:['read'],finance:['read','finance'],'publisher-manager':['read','publishers'],operator:['read','calls','setup','publishers','finance'],viewer:['read']};
export const assignableRoles=['admin','manager','analyst','finance','publisher-manager','operator','viewer'];
export function capability(path,detail={}){
 path=path.replace(/^\/api\//,'').replace(/^\//,'');
 if(path==='email-alerts'||path.startsWith('phone-app/')||/^management\/(profile|password|revoke-session|totp-[\w-]+|leave)$/.test(path))return 'personal';
 if(/^management\/(invite|role|remove|cancel-invite)$/.test(path)||path.startsWith('team/'))return 'team';
 if(path==='management/transfer')return 'ownership';
 if(path.startsWith('wallet-card'))return 'commerce';
 if(path.startsWith('merchant-payments'))return 'commerce';
 if(path==='wallet-checkout/create'||path.startsWith('workspace-tools/commerce/'))return 'commerce';
 if(/^operations\/(key|revoke|signing-key|webhook-preview)$/.test(path))return 'developers';
 if(path==='messaging/attachment-forward-policy')return 'settings';
 if(path==='messaging/media-retention')return 'settings';
 if(path.startsWith('messaging/'))return 'calls';
 if(path.startsWith('recording-imports/'))return 'calls';
 if(path==='voice/twilio-recording-fetch')return 'calls';
 if(path==='voice/telnyx-hangup')return 'calls';
 if(path==='screening/feed-policy')return 'settings';
 if(path==='screening/provider-policy')return 'settings';
 if(path==='screening/retention')return 'settings';
 if(path==='voice/telnyx-bind'||path==='voice/telnyx-reconcile'||path.startsWith('migration/')||path==='audit-retention'||path==='buyer-connections'||path==='call-protection'||path==='operations/brand'||path==='management/business'||path.startsWith('workspace-tools/delivery/')||path.startsWith('tracking-pixels')||path.startsWith('branding/'))return 'settings';
 if(path==='customer-notifications'||path==='customer-notifications/run'||path==='customer-schedules'||path==='customer-schedules/run')return 'finance';
 if(path.startsWith('finance-workbench/'))return 'finance';
 if(/^(invoices|invoice-entries|rental-rates|bookings|disputes)(\/|$)/.test(path)||/^network\/(invoices|invoice-entry|dispute|resolve-dispute|credit|budget)$/.test(path)||/^workspace-tools\/lifecycle\/(schedule|run|invoice-due|invoice-void|invoice-send|review|payout|cancel-payout)$/.test(path))return 'finance';
 if(/^network\/(publishers|quality)$/.test(path))return 'publishers';
 if(path==='network/pause')return detail.kind==='publisher'?'publishers':detail.kind?'setup':'pause';
 if(path.startsWith('management/report-view')||path==='management/delete-report-view')return 'read';
 if(path==='application/bulk-calls'||path==='analytics/review'||/^calls\/[\w-]+\/complete$/.test(path))return 'calls';
 if(/^(sites|renters|renter-invite|assignments|calls|routing|attribution|communications|voice|screening|routing-workbench|routing-rules|flows|flow-audio)(\/|$)/.test(path)||path.startsWith('application/')||/^management\/(numbers|caller-list|customer-state)$/.test(path)||/^network\/(buyers|contracts|suppression|ping|post|complete|exploration)$/.test(path)||/^workspace-tools\/(numbers|policy|flow|auction|intelligence)(\/|$)/.test(path)||path.startsWith('analytics/'))return 'setup';
 if(path==='workspace-tools/lifecycle/retention')return 'settings';
 return 'ownership';
}
export function permits(role,path,detail={}){const cap=capability(path,detail),allowed=roleCapabilities[role]||[];return cap==='personal'||allowed.includes(cap)||cap==='pause'&&(allowed.includes('setup')||allowed.includes('publishers'));}
