import React,{createContext,useContext,useState,useEffect,useRef,useCallback} from 'react';
const Context=createContext(()=>{});
export const useToast=()=>useContext(Context);
export function ToastProvider({children}){
 const [items,setItems]=useState([]);const timers=useRef(new Map());const sequence=useRef(0);
 const dismiss=useCallback(id=>{clearTimeout(timers.current.get(id));timers.current.delete(id);setItems(old=>old.filter(t=>t.id!==id));},[]);
 const notify=useCallback((message,kind='success')=>{const id=++sequence.current;setItems(old=>[...old,{id,message,kind}]);timers.current.set(id,setTimeout(()=>dismiss(id),5500));},[dismiss]);
 useEffect(()=>{const active=timers.current;return()=>active.forEach(clearTimeout);},[]);
 return <Context.Provider value={notify}>{children}<div className="ss-toasts" aria-live="polite">{items.map(t=><div className={'ss-toast '+t.kind} key={t.id}><span>{t.message}</span><button type="button" aria-label="Dismiss notification" onClick={()=>dismiss(t.id)}>×</button></div>)}</div></Context.Provider>;
}
