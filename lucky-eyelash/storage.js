(function(global){
  const cfg=global.LuckySupabase;
  if(!cfg) throw new Error('Missing supabase-config.js');

  function baseHeaders(extra={}){return {'apikey':cfg.publishableKey,'Content-Type':'application/json',...extra}}
  async function parseResponse(res){
    const text=await res.text();let data=null;
    if(text){try{data=JSON.parse(text)}catch{data=text}}
    if(!res.ok){
      const message=(data&&typeof data==='object'&&(data.message||data.details||data.hint||data.code))||`HTTP ${res.status}`;
      const err=new Error(String(message));err.status=res.status;err.data=data;throw err;
    }
    return data;
  }
  async function headersForStaff(optional=false){
    let token=null;
    if(global.StaffAuth?.getAccessToken) token=await global.StaffAuth.getAccessToken({optional:true});
    if(token) return baseHeaders({'Authorization':`Bearer ${token}`});
    if(optional) return baseHeaders();
    throw new Error('NOT_AUTHENTICATED');
  }
  function toDb(item){
    return {
      id:item.id,
      name:item.name,
      phone:item.phone,
      contact:item.contact||null,
      type:item.type||'service',
      category:item.category||'lash',
      item_id:item.itemId||item.item_id||null,
      item_th:item.itemTh||item.item_th||item.item||'',
      item_en:item.itemEn||item.item_en||item.itemTh||item.item_th||item.item||null,
      price:item.price==null?null:String(item.price),
      booking_date:item.date||item.booking_date,
      booking_time:item.time||item.booking_time,
      status:item.status||'pending',
      note:item.note||null,
      admin_note:item.adminNote||item.admin_note||null,
      created_at:item.createdAt||item.created_at||new Date().toISOString(),
      updated_at:item.updatedAt||item.updated_at||new Date().toISOString()
    };
  }
  function fromDb(row){
    return {
      id:row.id,name:row.name,phone:row.phone,contact:row.contact||'',type:row.type||'service',category:row.category||'lash',
      itemId:row.item_id||'',itemTh:row.item_th||'',itemEn:row.item_en||row.item_th||'',price:row.price||'',
      date:row.booking_date||row.date||'',time:String(row.booking_time||row.time||'').slice(0,5),status:row.status||'pending',
      note:row.note||'',adminNote:row.admin_note||'',createdAt:row.created_at||'',updatedAt:row.updated_at||''
    };
  }
  async function list(){
    const headers=await headersForStaff(false);
    const res=await fetch(`${cfg.url}/rest/v1/bookings?select=*&order=created_at.desc`,{headers});
    const rows=await parseResponse(res);return (rows||[]).map(fromDb);
  }
  async function get(id){
    const headers=await headersForStaff(false);
    const res=await fetch(`${cfg.url}/rest/v1/bookings?id=eq.${encodeURIComponent(id)}&select=*`,{headers});
    const rows=await parseResponse(res);return rows?.[0]?fromDb(rows[0]):null;
  }
  async function create(item,{publicInsert=false}={}){
    const payload=toDb(item);
    if(publicInsert){payload.status='pending';payload.admin_note=null}
    const headers=publicInsert?baseHeaders():await headersForStaff(false);
    headers['Prefer']=publicInsert?'return=minimal':'return=representation';
    const res=await fetch(`${cfg.url}/rest/v1/bookings`,{method:'POST',headers,body:JSON.stringify(payload)});
    const rows=await parseResponse(res);return (!publicInsert&&rows?.[0])?fromDb(rows[0]):item;
  }
  async function update(item){
    const headers=await headersForStaff(false);headers['Prefer']='return=representation';
    const payload=toDb(item);delete payload.id;delete payload.created_at;
    payload.updated_at=new Date().toISOString();
    const res=await fetch(`${cfg.url}/rest/v1/bookings?id=eq.${encodeURIComponent(item.id)}`,{method:'PATCH',headers,body:JSON.stringify(payload)});
    const rows=await parseResponse(res);return rows?.[0]?fromDb(rows[0]):item;
  }
  async function put(item){
    if(global.StaffAuth?.getAccessToken){
      const token=await global.StaffAuth.getAccessToken({optional:true});
      if(token){
        const existing=await get(item.id);
        return existing?update(item):create(item);
      }
    }
    return create(item,{publicInsert:true});
  }
  async function remove(id){
    const headers=await headersForStaff(false);
    const res=await fetch(`${cfg.url}/rest/v1/bookings?id=eq.${encodeURIComponent(id)}`,{method:'DELETE',headers});
    await parseResponse(res);return true;
  }
  async function clear(){
    const headers=await headersForStaff(false);
    const res=await fetch(`${cfg.url}/rest/v1/bookings?id=not.is.null`,{method:'DELETE',headers});
    await parseResponse(res);return true;
  }

  global.BookingStore={list,get,create,update,put,remove,clear};
})(window);
