import React,{useState} from 'react';
import {useDispatch} from 'react-redux';
import {useModal} from '../../Context/Modal';
import {useToast} from '../Experience/Toast';
import * as reviewActions from '../../store/reviews';
import * as spotActions from '../../store/spots';
export default function PostReview({spotId}){const dispatch=useDispatch(),{closeModal}=useModal(),notify=useToast();const [review,setReview]=useState(''),[stars,setStars]=useState(5),[busy,setBusy]=useState(false),[error,setError]=useState('');
 async function submit(e){e.preventDefault();if(busy||!review.trim())return;setBusy(true);setError('');try{await dispatch(reviewActions.newReview({review:review.trim(),stars,spotid:{spotId}}));}catch{setError('Could not submit review. You may have already reviewed this stay.');setBusy(false);return;}try{await Promise.all([dispatch(spotActions.getSpot(spotId)),dispatch(reviewActions.getAllReviews(spotId))]);notify('Review published.');}catch{notify('Review saved. Refresh to see it.');}closeModal();}
 return <form className="ss-experience-form" onSubmit={submit}><h1>How was your stay?</h1><fieldset><legend>Guest rating</legend><div className="ss-stars">{[1,2,3,4,5].map(n=><button key={n} type="button" aria-label={n+' stars'} aria-pressed={stars===n} className={n<=stars?'selected':''} onClick={()=>setStars(n)}>★</button>)}</div></fieldset><label>Your experience<textarea required rows={5} maxLength={2000} value={review} onChange={e=>setReview(e.target.value)}/></label>{error&&<p role="alert">{error}</p>}<button disabled={busy||!review.trim()} type="submit">{busy?'Publishing…':'Publish review'}</button></form>;
}
