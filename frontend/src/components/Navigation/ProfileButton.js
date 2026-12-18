import React,{useState,useEffect,useRef} from 'react';
import {useDispatch} from 'react-redux';
import {Link,useHistory} from 'react-router-dom';
import * as sessionActions from '../../store/session';
import OpenMenu from './OpenMenu';
import LoginForm from '../LoginFormPage/LoginForm';
import SignupForm from '../SignupFormPage/SignupForm';
import './Navigation.css';
export default function ProfileButton({user}){
 const dispatch=useDispatch(), history=useHistory(), ref=useRef(null);
 const [open,setOpen]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
 useEffect(()=>{if(!open)return; const outside=e=>{if(ref.current&&!ref.current.contains(e.target))setOpen(false);};const key=e=>{if(e.key==='Escape')setOpen(false);};document.addEventListener('click',outside);document.addEventListener('keydown',key);return()=>{document.removeEventListener('click',outside);document.removeEventListener('keydown',key);};},[open]);
 const run=async(action)=>{setBusy(true);setError('');try{await dispatch(action());setOpen(false);history.push('/');}catch{setError('Could not complete request. Please try again.');}finally{setBusy(false);}};
 return <div className="dropDown" ref={ref}><button className="ss-account" aria-expanded={open} aria-label="Account menu" onClick={()=>setOpen(!open)}>☰ <span>{user?user.username:'Account'}</span></button>{open&&<div className="ss-menu">{user?<><strong>Hello, {user.username}</strong><Link to="/trips" onClick={()=>setOpen(false)}>My trips</Link><Link to="/preferences" onClick={()=>setOpen(false)}>Profile & preferences</Link><Link to="/host" onClick={()=>setOpen(false)}>Host dashboard</Link><Link to="/spots/current" onClick={()=>setOpen(false)}>Manage your properties</Link><button disabled={busy} onClick={()=>run(sessionActions.logout)}>Log out</button></>:<><OpenMenu itemText="Log in" onItemClick={()=>setOpen(false)} modalComponent={<LoginForm/>}/><OpenMenu itemText="Sign up" onItemClick={()=>setOpen(false)} modalComponent={<SignupForm/>}/><button className="ss-demo" disabled={busy} onClick={()=>run(sessionActions.demoLogin)}>{busy?'Signing in…':'Try demo account'}</button></>}{error&&<p role="alert">{error}</p>}</div>}</div>;
}
