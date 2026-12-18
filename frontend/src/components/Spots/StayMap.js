import React,{useEffect,useRef,useMemo,useState} from 'react';
import {useHistory} from 'react-router-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

function coordinates(p){
 if(p.lat==null||p.lng==null||String(p.lat).trim()===''||String(p.lng).trim()==='')return null;
 const lat=Number(p.lat),lng=Number(p.lng);
 return Number.isFinite(lat)&&Number.isFinite(lng)&&Math.abs(lat)<=90&&Math.abs(lng)<=180?[lat,lng]:null;
}
const price=p=>Number.isFinite(Number(p.price))?'$'+Number(p.price).toLocaleString('en-US',{maximumFractionDigits:2}):'View stay';
export default function StayMap({spots,selected,onBounds}){
 const node=useRef(null), map=useRef(null), layer=useRef(null), markers=useRef(new Map());
 const history=useHistory(); const [tileError,setTileError]=useState(false);
 const points=useMemo(()=>spots.map(p=>({p,xy:coordinates(p)})).filter(x=>x.xy),[spots]);
 // Stable key prevents refitting when only hover, map bounds or favorites change.
 const pointKey=JSON.stringify(points.map(({p,xy})=>[p.id,xy,p.price,p.name,p.city,p.state,p.avgRating]));
 const latest=useRef(points);latest.current=points;
 useEffect(()=>{
  const m=L.map(node.current,{scrollWheelZoom:false,worldCopyJump:false,maxBounds:[[-85,-180],[85,180]],maxBoundsViscosity:1}).setView([20,0],2);
  map.current=m;layer.current=L.layerGroup().addTo(m);
  const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,noWrap:true,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(m);
  tiles.on('tileerror',()=>setTileError(true));
  const report=()=>{const b=m.getBounds();onBounds({south:b.getSouth(),north:b.getNorth(),west:b.getWest(),east:b.getEast()});};
  m.on('moveend',report);report();
  const resize=typeof ResizeObserver!=='undefined'?new ResizeObserver(()=>m.invalidateSize()):null;resize?.observe(node.current);
  return()=>{resize?.disconnect();m.remove();map.current=null;layer.current=null;markers.current.clear();};
 },[onBounds]);
 useEffect(()=>{
  const m=map.current,g=layer.current;if(!m||!g)return;
  g.clearLayers();markers.current.clear();
  const data=latest.current;
  for(const {p,xy} of data){
   const pill=document.createElement('span');pill.className='ss-price-pin';pill.textContent=price(p);
   const marker=L.marker(xy,{icon:L.divIcon({className:'ss-price-marker',html:pill,iconSize:[90,34],iconAnchor:[45,17]}),title:p.name,keyboard:true});
   const popup=document.createElement('div');popup.className='ss-map-popup';
   const title=document.createElement('strong');title.textContent=p.name;popup.append(title);
   const location=document.createElement('p');location.textContent=[p.city,p.state,p.country].filter(Boolean).join(', ');popup.append(location);
   const cost=document.createElement('p');cost.textContent=price(p)+' / night';popup.append(cost);
   const link=document.createElement('a');link.href='/spots/'+encodeURIComponent(p.id);link.textContent='View property →';link.addEventListener('click',e=>{if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){e.preventDefault();history.push(link.getAttribute('href'));}});popup.append(link);
   marker.bindPopup(popup,{maxWidth:230});marker.addTo(g);markers.current.set(p.id,{marker,pill});
  }
  if(data.length===1)m.setView(data[0].xy,11);else if(data.length>1)m.fitBounds(L.latLngBounds(data.map(x=>x.xy)),{padding:[45,45],maxZoom:12});
 },[pointKey,history]);
 useEffect(()=>{for(const [id,{marker,pill}] of markers.current){pill.classList.toggle('is-active',id===selected);marker.setZIndexOffset(id===selected?1000:0);}},[selected,pointKey]);
 function reset(){const m=map.current;if(!m||!points.length)return;if(points.length===1)m.setView(points[0].xy,11);else m.fitBounds(L.latLngBounds(points.map(x=>x.xy)),{padding:[45,45],maxZoom:12});}
 return <section className="ss-map-panel" aria-label="Property discovery map"><div className="ss-map-heading"><div><strong>Explore the map</strong><p>{points.length} mapped · {spots.length-points.length} without coordinates</p></div><button type="button" onClick={reset} disabled={!points.length}>Fit all stays</button></div>{tileError&&<p className="ss-map-warning" role="status">Some map tiles could not load. Listing search remains available.</p>}<div ref={node} className="ss-leaflet" aria-label="Interactive property map"/><p className="ss-map-note">Select a price marker to explore a stay. Map locations use listing coordinates.</p></section>;
}
