import type {MetadataRoute} from 'next';
export const dynamic='force-static';
export default function manifest():MetadataRoute.Manifest{return {name:'Vibhu OS · Portfolio Admin',short_name:'Vibhu OS',start_url:'/portfolio/admin/',scope:'/portfolio/admin/',display:'standalone',background_color:'#101827',theme_color:'#101827',icons:[{src:'/portfolio/admin-icon.svg',sizes:'192x192 512x512 any',type:'image/svg+xml',purpose:'any'}]}}
