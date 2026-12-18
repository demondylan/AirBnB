import {useEffect,useState} from 'react';
import {useDispatch,useSelector} from 'react-redux';
import {useParams,Link} from 'react-router-dom';
import * as spotActions from '../../store/spots';
import * as reviewActions from '../../store/reviews';
import OpenMenu from '../Navigation/OpenMenu';
import PostReview from '../Reviews/PostReview';
import DeleteReview from '../Reviews/DeleteReview';
import './Spots.css';
import PhotoGallery from '../Experience/PhotoGallery';
import Reservation from '../Bookings/Reservation';
import '../../Showcase.css';
export default function FindSpot(){
 const {spotId}=useParams(),dispatch=useDispatch(); const state=useSelector(s=>s.spots),user=useSelector(s=>s.session.user),reviewData=useSelector(s=>s.reviews);
 const [status,setStatus]=useState('loading');
 useEffect(()=>{let active=true;setStatus('loading');Promise.all([dispatch(spotActions.getSpot(spotId)),dispatch(reviewActions.getAllReviews(spotId))]).then(()=>active&&setStatus('ready')).catch(()=>active&&setStatus('error'));return()=>{active=false;};},[dispatch,spotId]);
 const spot=String(state.id)===String(spotId)?state:state[spotId]; const reviews=Object.values(reviewData).filter(r=>r&&String(r.spotid)===String(spotId));
 if(status==='loading')return <main className="ss-detail" role="status">Loading your stay…</main>;
 if(status==='error'||!spot||!spot.name)return <main className="ss-detail"><h1>Stay unavailable</h1><Link to="/">Return to stays</Link></main>;
 const photos=(spot.SpotImages||[]).filter(i=>i.url); const rating=Number(spot.avgRating)>0?Number(spot.avgRating).toFixed(1):'New';
 return <main className="ss-detail"><Link to="/">← Explore all stays</Link><h1>{spot.name}</h1><p className="ss-muted">★ {rating} · {reviews.length} reviews · {[spot.city,spot.state,spot.country].filter(Boolean).join(', ')}</p><PhotoGallery key={spotId} photos={photos} name={spot.name}/><div className="ss-detail-layout"><section><h2>Hosted by {spot.Owner?.firstName||'your host'} {spot.Owner?.lastName||''}</h2><p>{spot.description}</p><h2>Guest reviews</h2>{reviews.length===0&&<p>No reviews yet.</p>}{reviews.map(r=><article key={r.id} className="ss-review"><strong>{r.User?.firstName||'Guest'} · ★ {r.stars}</strong><p>{r.review}</p>{user&&user.id===r.userid&&<OpenMenu itemText="Delete review" modalComponent={<DeleteReview reviewId={r.id}/>}/>}</article>)}{user&&user.id!==spot.ownerId&&!reviews.some(r=>r.userid===user.id)&&<OpenMenu itemText="Write a review" modalComponent={<PostReview spotId={spotId}/>}/>}</section><aside className="ss-panel"><h2>${Number(spot.price).toLocaleString('en-US')} <small>/ night</small></h2><p>★ {rating} · {reviews.length} reviews</p><Reservation key={spotId} spot={spot} user={user}/>{user&&user.id===spot.ownerId&&<Link to={`/spots/${spotId}/edit`}>Edit property →</Link>}</aside></div></main>;
}
