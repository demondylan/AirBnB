import React,{useRef,useState} from 'react';
export default function PhotoGallery({photos,name}){
 const dialog=useRef(null),opener=useRef(null);const [index,setIndex]=useState(0);
 const move=n=>setIndex(i=>(i+n+photos.length)%photos.length);
 function open(i,e){opener.current=e.currentTarget;setIndex(i);dialog.current.showModal();}
 if(!photos.length)return <div className="ss-photo-empty">No property photos available</div>;
 return <><div className="ss-gallery ss-gallery-v7">{photos.slice(0,5).map((p,i)=><button className="ss-gallery-image" key={p.id||i} type="button" onClick={e=>open(i,e)} aria-label={'Open photo '+(i+1)}><img src={p.url} alt={`${name} — photo ${i+1}`}/></button>)}</div><button className="ss-outline ss-gallery-all" type="button" onClick={e=>open(0,e)}>View all {photos.length} photos</button><dialog ref={dialog} className="ss-lightbox" onClose={()=>opener.current?.focus()} onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1);}}}><div className="ss-lightbox-bar"><strong>{name}</strong><span>{index+1} / {photos.length}</span><button type="button" autoFocus onClick={()=>dialog.current.close()} aria-label="Close gallery">×</button></div><img src={photos[index]?.url} alt={`${name} — photo ${index+1}`}/><div className="ss-lightbox-bar"><button type="button" onClick={()=>move(-1)} disabled={photos.length<2}>← Previous</button><button type="button" onClick={()=>move(1)} disabled={photos.length<2}>Next →</button></div></dialog></>;
}
