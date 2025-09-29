import React, {useEffect, useState} from 'react';
export default function StoreList({token}){
  const [stores, setStores] = useState([]);
  const [q, setQ] = useState('');
  useEffect(()=>{ fetchStores(); },[]);
  const fetchStores = async ()=>{
    const res = await fetch('http://localhost:5000/api/stores', {headers:{'Authorization':'Bearer '+token}});
    const data = await res.json();
    setStores(data);
  };
  const rate = async (id, score)=>{
    const res = await fetch('http://localhost:5000/api/ratings/'+id, {method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer '+token}, body: JSON.stringify({score})});
    await res.json();
    fetchStores();
  };
  return (<div><h3>Stores</h3><input placeholder='search' value={q} onChange={e=>setQ(e.target.value)}/><button onClick={fetchStores}>Refresh</button><ul>{stores.filter(s=>s.name.toLowerCase().includes(q.toLowerCase())).map(s=>(<li key={s.id}><b>{s.name}</b> - {s.address} - Avg: {s.average? s.average.toFixed(2): 'N/A'} - Your: {s.userRating||'N/A'} <button onClick={()=>rate(s.id, 5)}>Rate 5</button><button onClick={()=>rate(s.id,4)}>Rate 4</button></li>))}</ul></div>);
}
