'use client';

import {useEffect} from 'react';
import {supabase,isSupabaseConfigured} from '../lib/supabase';

export type ThemePalette={background:string;panel:string;accent:string;accent2:string;text:string;muted:string;line:string};
export type ThemeConfig={portfolio:ThemePalette;admin:ThemePalette};

export const defaultTheme:ThemeConfig={
 portfolio:{background:'#0b0e14',panel:'#141923',accent:'#b9c7ff',accent2:'#83dbd1',text:'#f4f5fa',muted:'#a5aebd',line:'#2b3342'},
 admin:{background:'#0b0e14',panel:'#141923',accent:'#b9c7ff',accent2:'#83dbd1',text:'#f4f5fa',muted:'#a5aebd',line:'#2b3342'}
};

function applyPortfolio(p:ThemePalette){
 const r=document.documentElement;
 r.style.setProperty('--pf-bg',p.background);r.style.setProperty('--pf-panel',p.panel);r.style.setProperty('--pf-accent',p.accent);r.style.setProperty('--pf-accent2',p.accent2);r.style.setProperty('--pf-text',p.text);r.style.setProperty('--pf-muted',p.muted);r.style.setProperty('--pf-line',p.line);
}

export async function loadThemeConfig(){
 let config=defaultTheme;
 try{
  if(supabase&&isSupabaseConfigured){
   const url=supabase.storage.from('portfolio').getPublicUrl('site/theme.json').data.publicUrl;
   const res=await fetch(`${url}?v=${Date.now()}`,{cache:'no-store'});
   if(res.ok){const remote=await res.json();config={portfolio:{...defaultTheme.portfolio,...remote?.portfolio},admin:{...defaultTheme.admin,...remote?.admin}}}
  }
 }catch{}
 return config;
}

export default function ThemeRuntime(){
 useEffect(()=>{loadThemeConfig().then(c=>applyPortfolio(c.portfolio))},[]);
 return null;
}
