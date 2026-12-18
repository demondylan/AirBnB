import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import './Spots.css';
import StayMap from './StayMap';
import './StayMap.css';
import '../../Showcase.css';
function readList(key){try{const v=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(v)?v:[];}catch{return [];}}
function writeList(key,value){try{localStorage.setItem(key,JSON.stringify(value));}catch{}}
export default function SpotsHome() {
 const [data,setData]=useState([]);
 const [attempt,setAttempt]=useState(0);
 const [capped,setCapped]=useState(false);
 const [status,setStatus] = useState('loading');
 const [query,setQuery] = useState('');
 const [max,setMax] = useState('');
 const [min,setMin]=useState('');
 const [rating,setRating]=useState('');
 const [country,setCountry]=useState('');
 const [limit,setLimit]=useState(12);
 const [searches,setSearches]=useState(()=>readList('stayscape-searches'));
 const [recent]=useState(()=>readList('stayscape-recent'));
 const [collections,setCollections]=useState(()=>readList('stayscape-collections'));
 const [collection,setCollection]=useState('');
 const [collectionName,setCollectionName]=useState('');
 const [sort,setSort] = useState('recommended');
 const [saved,setSaved] = useState(() => {try { const v=JSON.parse(localStorage.getItem('stayscape-saved')||'[]'); return Array.isArray(v)?v:[]; } catch {return [];} });
 const [onlySaved,setOnlySaved] = useState(false);
 const [view,setView]=useState('split');
 const [bounds,setBounds]=useState(null);
 const [areaOnly,setAreaOnly]=useState(false);
 const [selected,setSelected]=useState(null);
 useEffect(()=>{const controller=new AbortController();let active=true;setStatus('loading');setCapped(false);
 (async()=>{const all=new Map();for(let page=1;page<=10;page++){const response=await fetch('/api/spots?page='+page+'&size=20',{signal:controller.signal});if(!response.ok)throw new Error('Listing request failed');const result=await response.json();const rows=Array.isArray(result)?result:result.Spots;if(!Array.isArray(rows))throw new Error('Invalid listing response');rows.forEach(p=>all.set(p.id,p));if(rows.length<20)break;if(page===10&&active)setCapped(true);}if(active){setData([...all.values()]);setStatus('ready');}})().catch(()=>{if(active)setStatus('error');});return()=>{active=false;controller.abort();};},[attempt]);
 useEffect(()=>{setLimit(12);},[query,min,max,rating,country,sort,onlySaved,collection,areaOnly]);
 useEffect(()=>writeList('stayscape-searches',searches),[searches]);
 useEffect(()=>writeList('stayscape-collections',collections),[collections]);
 useEffect(()=>{try {localStorage.setItem('stayscape-saved',JSON.stringify(saved));} catch {}},[saved]);
 const spots=data.filter(s=>s && s.id && s.name);
 const countries=[...new Set(spots.map(p=>p.country).filter(Boolean))].sort();
 const activeCollection=collections.find(c=>c.name===collection);
 const invalidRange=min!==''&&max!==''&&Number(min)>Number(max);
 function clearFilters(){setQuery('');setMin('');setMax('');setRating('');setCountry('');setSort('recommended');setOnlySaved(false);setCollection('');setAreaOnly(false);}
 function saveSearch(){const item={query,min,max,rating,country,sort};setSearches(old=>[item,...old.filter(x=>JSON.stringify(x)!==JSON.stringify(item))].slice(0,8));}
 function applySearch(x){clearFilters();setQuery(x.query||'');setMin(x.min||'');setMax(x.max||'');setRating(x.rating||'');setCountry(x.country||'');setSort(x.sort||'recommended');}
 function saveCollection(){const name=collectionName.trim();if(!name||collections.some(c=>c.name===name))return;setCollections(old=>[...old,{name,ids:[...saved]}]);setCollectionName('');setCollection(name);}

 const filtered=spots.filter(s=>!invalidRange && query.toLowerCase().trim().split(/\s+/).every(word=>[s.name,s.city,s.state,s.country,s.description].join(' ').toLowerCase().includes(word)) && (!min || Number(s.price)>=Number(min)) && (!max || Number(s.price)<=Number(max)) && (!rating || Number(s.avgRating)>=Number(rating)) && (!country||s.country===country) && (!onlySaved||saved.includes(s.id)) && (!activeCollection||activeCollection.ids.includes(s.id))).sort((a,b)=>sort==='low'?Number(a.price)-Number(b.price):sort==='high'?Number(b.price)-Number(a.price):sort==='rating'?(Number(b.avgRating)||0)-(Number(a.avgRating)||0):0);
 const visible=areaOnly&&view!=='list'&&bounds?filtered.filter(p=>{const lat=Number(p.lat),lng=Number(p.lng);return p.lat!=null&&p.lng!=null&&p.lat!==''&&p.lng!==''&&Number.isFinite(lat)&&Number.isFinite(lng)&&lat>=bounds.south&&lat<=bounds.north&&lng>=bounds.west&&lng<=bounds.east;}):filtered;
 return <main className="ss-main"><section className="ss-hero"><div className="ss-kicker">STAYSCAPE / DISCOVER MORE</div><h1>Somewhere new.<br/>Something memorable.</h1><p>Find a place that feels like your kind of getaway.</p><a className="ss-primary" href="#stays">Explore stays ↓</a></section>
 <section id="stays" className="ss-section"><div className="ss-kicker">THE COLLECTION</div><h2>Find your next escape</h2><div className="ss-filters"><label>Destination or property<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Where to?" /></label><label>Min nightly price<input type="number" min="0" value={min} onChange={e=>setMin(e.target.value)} placeholder="Any"/></label><label>Max nightly price<input type="number" min="1" value={max} onChange={e=>setMax(e.target.value)} placeholder="Any price"/></label><label>Country<select value={country} onChange={e=>setCountry(e.target.value)}><option value="">All countries</option>{countries.map(c=><option key={c}>{c}</option>)}</select></label><label>Minimum rating<select value={rating} onChange={e=>setRating(e.target.value)}><option value="">Any rating</option><option value="3">3+ stars</option><option value="4">4+ stars</option><option value="4.5">4.5+ stars</option></select></label><label>Sort by<select value={sort} onChange={e=>setSort(e.target.value)}><option value="recommended">Recommended</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="rating">Top rated</option></select></label><button className="ss-outline" aria-pressed={onlySaved} onClick={()=>setOnlySaved(!onlySaved)}>{onlySaved?'All stays':'♡ Saved stays'}</button></div>
 <div className="ss-discovery-tools"><button className="ss-outline" onClick={clearFilters}>Reset filters</button><button className="ss-outline" onClick={saveSearch} disabled={invalidRange}>Save search</button><label>Saved collection<select value={collection} onChange={e=>setCollection(e.target.value)}><option value="">All collections</option>{collections.map(c=><option key={c.name}>{c.name}</option>)}</select></label>{activeCollection&&<button className="ss-outline" onClick={()=>{setCollections(old=>old.filter(c=>c.name!==collection));setCollection('');}}>Remove collection</button>}<label>Collection name<input maxLength={50} value={collectionName} onChange={e=>setCollectionName(e.target.value)} placeholder="Weekend escapes"/></label><button className="ss-outline" onClick={saveCollection} disabled={!saved.length||!collectionName.trim()||collections.some(c=>c.name===collectionName.trim())}>Save favorites as collection</button></div>
 {searches.length>0&&<div className="ss-history"><strong>Saved searches</strong>{searches.map((x,i)=><button className="ss-outline" key={i} onClick={()=>applySearch(x)}>{[x.query,x.country,x.min&&'From $'+x.min,x.max&&'Up to $'+x.max,x.rating&&x.rating+'+ stars',x.sort!=='recommended'&&x.sort].filter(Boolean).join(' · ')||'All stays'}</button>)}<button className="ss-outline" onClick={()=>setSearches([])}>Clear</button></div>}
 {invalidRange&&<p role="alert">Minimum price cannot exceed maximum price.</p>}{capped&&<p className="ss-muted">Showing the first 200 listings supported by the current discovery API.</p>}
 {status==='loading'?<p role="status">Finding your stays…</p>:status==='error'?<p role="alert">Could not load stays. Check the backend and <button type="button" onClick={()=>setAttempt(x=>x+1)}>retry</button>.</p>:<><div className="ss-map-toolbar"><p className="ss-muted">{visible.length} {visible.length===1?'stay':'stays'} found</p><div className="ss-view-switch" aria-label="Discovery layout">{[['list','List'],['split','List + map'],['map','Map']].map(([id,label])=><button key={id} type="button" aria-pressed={view===id} onClick={()=>{setView(id);if(id==='list')setAreaOnly(false);}}>{label}</button>)}</div>{view!=='list'&&<label className="ss-area-check"><input type="checkbox" checked={areaOnly} onChange={e=>setAreaOnly(e.target.checked)}/> Search this map area</label>}</div><div className={`ss-discovery ss-discovery-${view}`}>{view!=='map'&&<div className="ss-grid">{visible.slice(0,limit).map(s=><article className={`ss-card ${selected===s.id?'ss-map-selected':''}`} key={s.id} onMouseEnter={()=>setSelected(s.id)} onMouseLeave={()=>setSelected(null)} onFocus={()=>setSelected(s.id)} onBlur={()=>setSelected(null)}><div className="ss-photo"><Link to={`/spots/${s.id}`}><img src={s.previewImage} alt={s.name} loading="lazy" onError={e=>{e.currentTarget.style.visibility='hidden';}}/></Link><button className="ss-heart" aria-label={saved.includes(s.id)?'Remove from saved stays':'Save stay'} aria-pressed={saved.includes(s.id)} onClick={()=>setSaved(old=>old.includes(s.id)?old.filter(id=>id!==s.id):[...old,s.id])}>{saved.includes(s.id)?'♥':'♡'}</button></div><Link className="ss-cardbody" to={`/spots/${s.id}`}><div className="ss-location"><strong>{[s.city,s.state].filter(Boolean).join(', ')}</strong><span>★ {Number(s.avgRating)>0?Number(s.avgRating).toFixed(1):'New'}</span></div><h3>{s.name}</h3><p>{s.country}</p><strong>${Number(s.price).toLocaleString('en-US')} <small>/ night</small></strong></Link></article>)}{visible.length>limit&&<button className="ss-outline ss-more" onClick={()=>setLimit(n=>n+12)}>Show more stays ({visible.length-limit} remaining)</button>}</div>}{view!=='list'&&<StayMap spots={filtered} selected={selected} onBounds={setBounds}/>}</div>{!visible.length&&<p className="ss-empty">No matching stays. Try changing your filters.</p>}</> }</section>{recent.length>0&&<section className="ss-section"><h2>Recently viewed</h2><div className="ss-history">{recent.map(p=><Link className="ss-outline" key={p.id} to={`/spots/${p.id}`}>{p.name}</Link>)}</div></section>}<footer className="ss-footer">StayScape · Vacation rental marketplace · Portfolio project</footer></main>;
}
