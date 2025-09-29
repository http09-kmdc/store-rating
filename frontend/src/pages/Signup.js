import React, {useState} from 'react';
export default function Signup({onLogin}){
  const [form,setForm]=useState({name:'',email:'',address:'',password:''});
  const submit=async e=>{
    e.preventDefault();
    const res = await fetch('http://localhost:5000/api/auth/signup',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(form)});
    const data = await res.json();
    alert(data.message || 'Signed up');
  }
  return (<form onSubmit={submit}><h3>Signup</h3><input placeholder='name' value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/><br/><input placeholder='email' value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/><br/><input placeholder='address' value={form.address} onChange={e=>setForm({...form,address:e.target.value})}/><br/><input placeholder='password' type='password' value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/><br/><button>Signup</button></form>);
}
