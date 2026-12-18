import {csrfFetch} from '../../store/csrf';
export const today = () => new Date().toISOString().slice(0,10);
export const day = value => String(value || '').slice(0,10);
export const nights = (a,b) => Math.round((Date.parse(b)-Date.parse(a))/86400000);
export const money = value => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(value);
export async function request(url,options){
 try {const response=await csrfFetch(url,options);return await response.json();}
 catch(error){let message='Request failed. Please try again.';if(error && typeof error.json==='function'){try{const body=await error.json();message=body.message||message;}catch{}}throw new Error(message);}
}
