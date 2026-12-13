import {roleCapabilities,assignableRoles,permits,capability} from './public/role-model.js';
export function workspaceRoles(db,{query,run,fail}){
 db.exec(`CREATE TABLE IF NOT EXISTS user_workspace_roles(user TEXT PRIMARY KEY REFERENCES users(id),role TEXT NOT NULL);CREATE TABLE IF NOT EXISTS invite_workspace_roles(token TEXT PRIMARY KEY,role TEXT NOT NULL);`);
 const role=user=>user.workspaceRole?user.workspaceRole:user.role==='owner'?'owner':query('SELECT role FROM user_workspace_roles WHERE user=?',user.id||'')[0]?.role||user.role;
 return {role,model:roleCapabilities,assignableRoles,
  session(user){const workspaceRole=role(user);return {workspaceRole,capabilities:roleCapabilities[workspaceRole]||[],role:workspaceRole==='admin'||workspaceRole==='finance'?'owner':['analyst'].includes(workspaceRole)?'viewer':user.role};},
  guard(user,method,path,data){if(user.renter||role(user)==='owner')return;const workspaceRole=role(user);if(!query('SELECT user FROM user_workspace_roles WHERE user=?',user.id||'').length)return;if(!['GET','HEAD','OPTIONS'].includes(method)&&!permits(workspaceRole,path,data))fail('Your '+workspaceRole+' role cannot perform this operation.',403);},
  project(user,method,path){if(user.renter||user.role==='owner')return user;const workspaceRole=role(user);if(!query('SELECT user FROM user_workspace_roles WHERE user=?',user.id||'').length)return user;if(capability(path)==='personal')return {...user,workspaceRole};return {...user,workspaceRole,originalRole:user.role,role:method==='GET'?(workspaceRole==='admin'?'owner':'viewer'):'owner'};},
  category:capability
 };
}
