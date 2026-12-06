import type {Metadata} from 'next';
import './cms-panels.css';
export const metadata:Metadata={title:'Portfolio Admin · Vibhu OS',robots:{index:false,follow:false},manifest:'/portfolio/admin/manifest.webmanifest'};
import BrandIconRepair from '../BrandIconRepair';
import AdminSessionGuardian from './AdminSessionGuardian';
import AdminNavigationEnhancer from './AdminNavigationEnhancer';

export default function AdminLayout({children}:{children:React.ReactNode}){return <>{children}<AdminSessionGuardian/><BrandIconRepair/><AdminNavigationEnhancer/></>}
