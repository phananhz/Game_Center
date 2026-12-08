const { createHash } = require('node:crypto');
module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control','no-store');
  if (!['GET','PUT'].includes(req.method)) { res.setHeader('Allow','GET, PUT'); return res.status(405).json({error:'Phương thức không hợp lệ.'}); }
  const token = (req.headers.authorization || '').replace(/^Bearer /,'');
  if (!/^[a-f0-9]{64}$/.test(token)) return res.status(401).json({error:'Khóa lưu không hợp lệ.'});
  const url=process.env.SUPABASE_URL, key=process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!url||!key) return res.status(503).json({error:'Chưa cấu hình Supabase trên máy chủ. Ván vẫn được lưu trên máy.'});
  const id=createHash('sha256').update(token).digest('hex');
  const headers={apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'};
  try {
    let response;
    if(req.method==='PUT') {
      let body=req.body;
      if(typeof body==='string') { try{body=JSON.parse(body);}catch{return res.status(400).json({error:'Dữ liệu JSON không hợp lệ.'});} }
      const s=body&&body.state;
      if(!s||s.version!==1||!Array.isArray(s.hands)||s.hands.length<2||s.hands.length>7||!Array.isArray(s.pile)||!s.pile.length||!Array.isArray(s.deck)||JSON.stringify(s).length>60000) return res.status(400).json({error:'Bản lưu không hợp lệ hoặc quá lớn.'});
      response=await fetch(url+'/rest/v1/game_saves?on_conflict=id',{method:'POST',headers:{...headers,Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({id,state:s,updated_at:new Date().toISOString()}),signal:AbortSignal.timeout(10000)});
      if(!response.ok) throw new Error('storage');
      return res.status(200).json({ok:true});
    }
    response=await fetch(url+'/rest/v1/game_saves?id=eq.'+id+'&select=state',{headers,signal:AbortSignal.timeout(10000)});
    if(!response.ok) throw new Error('storage');
    const rows=await response.json();
    return rows.length?res.status(200).json(rows[0]):res.status(404).json({error:'Chưa có ván lưu trên cloud.'});
  } catch { return res.status(502).json({error:'Không kết nối được kho lưu Supabase. Hãy thử lại sau.'}); }
};
