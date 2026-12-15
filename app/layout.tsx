import AppearanceToggle from './AppearanceToggle';
import type { Metadata } from 'next';
import './globals.css';
import './reference.css';
import './profile.css';
import './admin/admin.css';
import './final-fixes.css';
import './latest-upgrades.css';
import './image-fixes.css';
import './design-v5.css';
import './design-v6.css';
import './premium-v7.css';
import './ai-market.css';
import './portfolio-v8.css';
import './portfolio-v9.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://vibhu10.github.io/portfolio/'),
  openGraph:{title:'Kumar Vibhu — Full-Stack Developer',description:'Explore production-ready products, technical experience, and client services.',url:'https://vibhu10.github.io/portfolio/',type:'website',images:[{url:'https://vibhu10.github.io/portfolio/profile-320.jpg'}]},
  twitter:{card:'summary',title:'Kumar Vibhu — Full-Stack Developer'},
  title: 'Kumar Vibhu — Full-Stack Developer',
  description: 'Kumar Vibhu is a Full-Stack Developer building production-ready web applications, data platforms, APIs, automation and scalable user experiences.',
  keywords: ['Kumar Vibhu','Full-Stack Developer','React Developer','Next.js Developer','Node.js Developer','MERN Developer','AI Application Development','AI Automation','LLM Integration','React Native'],
};

export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}<AppearanceToggle/></body></html>}
