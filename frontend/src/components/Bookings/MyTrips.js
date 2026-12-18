import {useEffect,useState} from 'react';
import {useSelector} from 'react-redux';
import {Link} from 'react-router-dom';
import {request,today,day,nights,money} from './api';
import './Bookings.css';
export default function MyTrips(){
 const user=useSelector(s=>s.session.user);const [trips,setTrips]=useState([]),[status,setStatus]=useState('loading'),[error,setError]=useState(''),[busy,setBusy]=useState(null),[revision,setRevision]=useState(0);
 const uid=user?.id;
 useEffect(()=>{let active=true;setTrips([]);setError('');if(!uid)return;setStatus('loading');request('/api/bookings/current').then(data=>{if(active){if(!Array.isArray(data))throw new Error('Invalid trips response');setTrips(data);setStatus('ready');}}).catch(err=>{if(active){setError(err.message);setStatus('error');}});return()=>{active=false;};},[uid,revision]);
 async function cancel(id){if(busy!==null||!window.confirm('Cancel this reservation?'))return;setBusy(id);setError('');try{await request(`/api/bookings/${id}`,{method:'DELETE'});setTrips(old=>old.filter(t=>t.id!==id));}catch(err){setError(err.message);}finally{setBusy(null);}}
 if(!user)return <main className="ss-main"><h1>My trips</h1><p>Please log in to view your reservations.</p><Link to="/login">Log in</Link></main>;
 function group(title,items){return <section><h2>{title}</h2>{!items.length&&<p className="ss-muted">No stays in this category.</p>}<div className="ss-trip-grid">{items.map(t=>{const spot=t.Spot||{},count=nights(day(t.startDate),day(t.endDate));return <article className="ss-panel ss-trip" key={t.id}>{t.previewImage&&<img src={t.previewImage} alt={spot.name||'Property'}/>}<div><h3>{spot.name||'Property'}</h3><p>{[spot.city,spot.state].filter(Boolean).join(', ')}</p><p>{day(t.startDate)} → {day(t.endDate)} · {count} nights</p>{Number.isFinite(Number(spot.price))&&<p>Estimated at current rate: {money(count*Number(spot.price))}</p>}<Link to={`/spots/${spot.id||t.spotid}`}>View property →</Link>{day(t.startDate)>=today()&&<button type="button" disabled={busy!==null} onClick={()=>cancel(t.id)}>{busy===t.id?'Cancelling…':'Cancel reservation'}</button>}</div></article>;})}</div></section>;}
 return <main className="ss-main"><div className="ss-kicker">YOUR STAYSCAPE</div><h1>My trips</h1><p>Manage your reservations and revisit your past stays.</p><Link to="/spots">Explore more stays →</Link>{error&&<p role="alert">{error} <button onClick={()=>setRevision(v=>v+1)}>Refresh</button></p>}{status==='loading'?<p role="status">Loading reservations…</p>:status==='ready'&&<>{group('Upcoming stays',trips.filter(t=>day(t.startDate)>=today()))}{group('In progress',trips.filter(t=>day(t.startDate)<today()&&day(t.endDate)>today()))}{group('Past stays',trips.filter(t=>day(t.endDate)<=today()))}</>}</main>;
}
