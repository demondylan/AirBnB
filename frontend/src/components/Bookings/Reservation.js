import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import OpenMenu from '../Navigation/OpenMenu';
import LoginForm from '../LoginFormPage/LoginForm';
import {request,today,day,nights,money} from './api';
import './Bookings.css';
export default function Reservation({spot,user}){
 const [start,setStart]=useState(''),[end,setEnd]=useState(''),[ranges,setRanges]=useState([]),[status,setStatus]=useState('loading'),[error,setError]=useState(''),[busy,setBusy]=useState(false),[confirmed,setConfirmed]=useState(false),[revision,setRevision]=useState(0);
 useEffect(()=>{let active=true;setStatus('loading');request(`/api/spots/${spot.id}/bookings`).then(data=>{if(active){if(!Array.isArray(data))throw new Error('Invalid availability response');setRanges(data);setStatus('ready');}}).catch(()=>{if(active)setStatus('error');});return()=>{active=false;};},[spot.id,revision]);
 const count=nights(start,end),price=Number(spot.price),owner=user&&Number(user.id)===Number(spot.ownerId);
 const valid=!!start&&!!end&&start>=today()&&count>0;
 const conflict=valid&&ranges.some(r=>day(r.startDate)<end&&day(r.endDate)>start);
 async function reserve(e){e.preventDefault();if(!user||owner||!valid||conflict||busy||status!=='ready')return;setBusy(true);setError('');try{await request(`/api/spots/${spot.id}/bookings`,{method:'POST',body:JSON.stringify({startDate:start,endDate:end})});setConfirmed(true);setRevision(v=>v+1);}catch(err){setError(err.message);setRevision(v=>v+1);}finally{setBusy(false);}}
 if(owner)return <p>You own this property. Manage it from your host menu.</p>;
 if(confirmed)return <div className="ss-book-success" role="status"><h3>Reservation confirmed!</h3><p>{start} → {end} · {count} nights</p><Link className="ss-primary" to="/trips">View my trips</Link></div>;
 return <form className="ss-book" onSubmit={reserve}><h3>Plan your stay</h3><div className="ss-book-dates"><label>Check-in<input type="date" required min={today()} value={start} onChange={e=>{setStart(e.target.value);setError('');}}/></label><label>Checkout<input type="date" required min={start||today()} value={end} onChange={e=>{setEnd(e.target.value);setError('');}}/></label></div>{status==='loading'&&<p role="status">Checking availability…</p>}{status==='error'&&<p role="alert">Availability unavailable. <button type="button" onClick={()=>setRevision(v=>v+1)}>Retry</button></p>}{conflict&&<p role="alert">These dates overlap another reservation.</p>}{start&&end&&!valid&&<p role="alert">Choose valid dates with checkout after check-in.</p>}{valid&&<div className="ss-book-total"><span>{money(price)} × {count} nights</span><strong>{money(price*count)}</strong></div>}<details><summary>Reserved date ranges</summary>{ranges.filter(r=>day(r.endDate)>today()).length? <ul>{ranges.filter(r=>day(r.endDate)>today()).map((r,i)=><li key={i}>{day(r.startDate)} to {day(r.endDate)}</li>)}</ul>:<p>No upcoming reservations listed.</p>}</details>{error&&<p role="alert">{error}</p>}{user?<button className="ss-primary" disabled={!valid||conflict||busy||status!=='ready'}>{busy?'Reserving…':'Reserve stay'}</button>:<OpenMenu itemText="Log in to reserve" modalComponent={<LoginForm/>}/>}<small>Portfolio demo · no payment collected.</small></form>;
}
