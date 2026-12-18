import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import ProfileButton from './ProfileButton';
import './Navigation.css';
export default function Navigation({isLoaded}) {
 const user=useSelector(state=>state.session.user); const location=useLocation();
 return <header id="Header"><NavLink className="ss-brand" to="/" aria-label="StayScape home"><span>⌂</span> stayscape</NavLink><nav className="ss-nav"><NavLink exact to="/">Discover</NavLink><NavLink exact to="/spots">All stays</NavLink></nav><div id="userCorner">{isLoaded&&<>{user&&location.pathname.toLowerCase()!=='/spots/create'&&<NavLink className="ss-host" to="/spots/create">List your property</NavLink>}<ProfileButton user={user}/></>}</div></header>;
}
