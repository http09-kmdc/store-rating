import React, {useState, useEffect} from 'react';
import Login from './pages/Login';
import Signup from './pages/Signup';
import StoreList from './pages/StoreList';

export default function App(){
  const [token, setToken] = useState(localStorage.getItem('token')||null);
  if(!token){
    return (<div style={{padding:20}}><h2>Welcome</h2><Signup onLogin={(t)=>{setToken(t); localStorage.setItem('token', t)}}/><hr/><Login onLogin={(t)=>{setToken(t); localStorage.setItem('token', t)}}/></div>);
  }
  return (<div style={{padding:20}}><button onClick={()=>{localStorage.removeItem('token'); setToken(null)}}>Logout</button><StoreList token={token} /></div>);
}
