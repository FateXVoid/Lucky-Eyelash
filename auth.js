(function(global){
  const cfg=global.LuckySupabase;
  if(!cfg) throw new Error('Missing supabase-config.js');

  const SESSION_KEY='luckySupabaseStaffSessionV1';
  const PROFILE_KEY='luckySupabaseStaffProfileV1';

  function readJSON(key){
    try{return JSON.parse(localStorage.getItem(key)||'null')}catch{return null}
  }
  function writeJSON(key,value){localStorage.setItem(key,JSON.stringify(value))}
  function remove(key){localStorage.removeItem(key)}
  function emailForUsername(username){
    const raw=String(username||'').trim();
    const lower=raw.toLowerCase();
    if(cfg.staffEmails && cfg.staffEmails[lower]) return cfg.staffEmails[lower];
    const safe=lower.replace(/[^a-z0-9._-]/g,'');
    return safe?`${safe}@${cfg.staffDomain}`:'';
  }
  function baseHeaders(extra={}){
    return {'apikey':cfg.publishableKey,'Content-Type':'application/json',...extra};
  }
  async function parseResponse(res){
    const text=await res.text();
    let data=null;
    if(text){try{data=JSON.parse(text)}catch{data=text}}
    if(!res.ok){
      const message=(data&&typeof data==='object'&&(data.msg||data.message||data.error_description||data.error))||`HTTP ${res.status}`;
      const err=new Error(String(message));err.status=res.status;err.data=data;throw err;
    }
    return data;
  }
  function saveSession(data){
    const expiresIn=Number(data.expires_in||3600);
    const session={
      access_token:data.access_token,
      refresh_token:data.refresh_token,
      expires_at:Date.now()+expiresIn*1000,
      user:data.user||null
    };
    writeJSON(SESSION_KEY,session);
    return session;
  }
  function clearSession(){remove(SESSION_KEY);remove(PROFILE_KEY)}
  function currentUser(){return readJSON(PROFILE_KEY)}
  function hasStoredSession(){const s=readJSON(SESSION_KEY);return !!(s&&s.access_token&&s.refresh_token)}

  async function refreshSession(){
    const session=readJSON(SESSION_KEY);
    if(!session?.refresh_token) return null;
    try{
      const res=await fetch(`${cfg.url}/auth/v1/token?grant_type=refresh_token`,{
        method:'POST',headers:baseHeaders(),body:JSON.stringify({refresh_token:session.refresh_token})
      });
      const data=await parseResponse(res);
      return saveSession(data);
    }catch(err){clearSession();return null}
  }
  async function getAccessToken(options={}){
    let session=readJSON(SESSION_KEY);
    if(!session?.access_token) return options.optional?null:null;
    if(Number(session.expires_at||0)-Date.now()<60_000){session=await refreshSession()}
    return session?.access_token||null;
  }
  async function authHeaders(){
    const token=await getAccessToken();
    if(!token) throw new Error('NOT_AUTHENTICATED');
    return baseHeaders({'Authorization':`Bearer ${token}`});
  }
  async function fetchProfile(userId){
    const headers=await authHeaders();
    const res=await fetch(`${cfg.url}/rest/v1/profiles?id=eq.${encodeURIComponent(userId)}&select=id,username,display_name,role`,{headers});
    const rows=await parseResponse(res);
    const row=Array.isArray(rows)?rows[0]:null;
    if(!row || !['manager','staff'].includes(row.role)) throw new Error('STAFF_PROFILE_NOT_FOUND');
    const profile={id:row.id,username:row.username,name:row.display_name,display_name:row.display_name,role:row.role,active:true};
    writeJSON(PROFILE_KEY,profile);
    return profile;
  }
  async function login(username,password){
    const email=emailForUsername(username);
    if(!email||!password) return {ok:false,message:'INVALID_CREDENTIALS'};
    try{
      const res=await fetch(`${cfg.url}/auth/v1/token?grant_type=password`,{
        method:'POST',headers:baseHeaders(),body:JSON.stringify({email,password:String(password)})
      });
      const data=await parseResponse(res);
      saveSession(data);
      const profile=await fetchProfile(data.user.id);
      return {ok:true,user:profile};
    }catch(err){clearSession();return {ok:false,message:err.message||'INVALID_CREDENTIALS'}}
  }
  async function ensureSession(){
    const token=await getAccessToken({optional:true});
    const session=readJSON(SESSION_KEY);
    if(!token||!session?.user?.id){clearSession();return false}
    try{await fetchProfile(session.user.id);return true}catch{clearSession();return false}
  }
  function requireAuth(){return hasStoredSession()&&!!currentUser()}
  async function logout(){
    try{
      const token=await getAccessToken({optional:true});
      if(token){await fetch(`${cfg.url}/auth/v1/logout`,{method:'POST',headers:baseHeaders({'Authorization':`Bearer ${token}`})})}
    }catch{}
    clearSession();
  }
  async function listUsers(){
    const headers=await authHeaders();
    const res=await fetch(`${cfg.url}/rest/v1/profiles?select=id,username,display_name,role,created_at&order=display_name.asc`,{headers});
    const rows=await parseResponse(res);
    return (rows||[]).map(row=>({id:row.id,username:row.username,name:row.display_name,display_name:row.display_name,role:row.role,active:true,createdAt:row.created_at}));
  }

  // Creating/disabling other Auth users requires a trusted server/Admin API.
  // The public browser key intentionally cannot do that safely.
  async function addUser(){throw new Error('MANAGE_STAFF_IN_SUPABASE')}
  async function toggleActive(){throw new Error('MANAGE_STAFF_IN_SUPABASE')}
  async function resetPassword(){throw new Error('MANAGE_STAFF_IN_SUPABASE')}

  global.StaffAuth={login,logout,currentUser,requireAuth,ensureSession,getAccessToken,listUsers,addUser,toggleActive,resetPassword,emailForUsername};
})(window);
