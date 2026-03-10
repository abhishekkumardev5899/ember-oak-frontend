import Link from 'next/link';
import Header from '@/components/layout/Header';
import { Clock, Star, Award, UtensilsCrossed } from 'lucide-react';

export default function HomePage() {
  return (
    <div style={{minHeight:'100vh',background:'var(--cream-100)'}}>
      <Header />

      {/* Hero */}
      <section style={{
        background:'linear-gradient(160deg,var(--espresso-950) 0%,var(--espresso-800) 60%,var(--espresso-900) 100%)',
        color:'var(--cream-100)',
        padding:'96px 24px 80px',
        position:'relative',
        overflow:'hidden',
      }}>
        {/* Decorative circles */}
        <div style={{position:'absolute',top:-80,right:-80,width:400,height:400,borderRadius:'50%',background:'radial-gradient(circle,rgba(212,169,67,0.12) 0%,transparent 70%)',pointerEvents:'none'}} />
        <div style={{position:'absolute',bottom:-60,left:-40,width:300,height:300,borderRadius:'50%',background:'radial-gradient(circle,rgba(212,169,67,0.06) 0%,transparent 70%)',pointerEvents:'none'}} />

        <div style={{maxWidth:1280,margin:'0 auto',textAlign:'center',position:'relative'}}>
          <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:12,marginBottom:20}}>
            <div style={{height:1,width:48,background:'var(--gold-400)',opacity:0.6}} />
            <span style={{fontFamily:"'DM Mono',monospace",fontSize:11,color:'var(--gold-400)',letterSpacing:'0.15em',textTransform:'uppercase'}}>Est. 2024 · Fine Dining</span>
            <div style={{height:1,width:48,background:'var(--gold-400)',opacity:0.6}} />
          </div>

          <h1 style={{fontFamily:"'Playfair Display',serif",fontSize:'clamp(52px,9vw,100px)',fontWeight:800,lineHeight:1,marginBottom:24,color:'var(--cream-50)'}}>
            Ember <span style={{color:'var(--gold-400)',fontStyle:'italic'}}>&</span> Oak
          </h1>

          <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:18,color:'rgba(253,249,237,0.65)',maxWidth:520,margin:'0 auto 40px',lineHeight:1.7}}>
            A celebration of seasonal ingredients, honest cooking, and the pleasure of sharing a great meal.
          </p>

          <div style={{display:'flex',flexWrap:'wrap',gap:12,justifyContent:'center'}}>
            <Link href="/menu" className="btn-gold" style={{fontSize:15,padding:'14px 32px',borderRadius:12}}>
              Browse Our Menu
            </Link>
            <Link href="/auth" style={{
              display:'inline-flex',alignItems:'center',justifyContent:'center',
              padding:'13px 32px',borderRadius:12,border:'1.5px solid rgba(253,249,237,0.25)',
              color:'rgba(253,249,237,0.85)',fontFamily:"'DM Sans',sans-serif",fontSize:15,fontWeight:500,
              textDecoration:'none',transition:'all 0.2s',background:'rgba(255,255,255,0.05)',
            }}>Sign In to Order</Link>
          </div>

          {/* Stats row */}
          <div style={{display:'flex',flexWrap:'wrap',gap:32,justifyContent:'center',marginTop:64}}>
            {[['12+','Seasonal Dishes'],['10 min','Avg. Prep Time'],['4.9','Guest Rating']].map(([val,label]) => (
              <div key={label} style={{textAlign:'center'}}>
                <div style={{fontFamily:"'Playfair Display',serif",fontSize:32,fontWeight:700,color:'var(--gold-400)'}}>{val}</div>
                <div style={{fontFamily:"'DM Sans',sans-serif",fontSize:13,color:'rgba(253,249,237,0.5)',marginTop:2}}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section style={{maxWidth:1280,margin:'0 auto',padding:'80px 24px'}}>
        <div style={{textAlign:'center',marginBottom:52}}>
          <p style={{fontFamily:"'DM Mono',monospace",fontSize:11,color:'var(--espresso-400)',letterSpacing:'0.15em',textTransform:'uppercase',marginBottom:12}}>Why Dine With Us</p>
          <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:38,fontWeight:700,color:'var(--espresso-900)'}}>The Ember & Oak Experience</h2>
        </div>

        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))',gap:24}}>
          {[
            {icon:Clock,title:'Real-Time Tracking',desc:'Watch your order progress from kitchen to table with live status updates — no guessing, no waiting in the dark.',color:'#3b82f6'},
            {icon:Star,title:'Seasonal Menu',desc:'Carefully curated dishes crafted with locally sourced, seasonal ingredients. Changed every quarter.',color:'var(--gold-500)'},
            {icon:Award,title:'Award-Winning Kitchen',desc:'Our chefs bring decades of fine dining experience to every plate. Excellence in every detail.',color:'var(--sage-400)'},
          ].map(({icon:Icon,title,desc,color}) => (
            <div key={title} className="card" style={{padding:32,textAlign:'center'}}>
              <div style={{
                width:60,height:60,borderRadius:16,
                background:`${color}18`,border:`1.5px solid ${color}30`,
                display:'flex',alignItems:'center',justifyContent:'center',
                margin:'0 auto 20px',
              }}>
                <Icon size={26} color={color} />
              </div>
              <h3 style={{fontFamily:"'Playfair Display',serif",fontSize:20,fontWeight:700,color:'var(--espresso-900)',marginBottom:10}}>{title}</h3>
              <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:14,color:'var(--espresso-500)',lineHeight:1.65}}>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer style={{background:'var(--espresso-950)',color:'rgba(253,249,237,0.4)',textAlign:'center',padding:'32px 24px',fontFamily:"'DM Sans',sans-serif",fontSize:13}}>
        © 2024 Ember & Oak · Crafted with care
      </footer>
    </div>
  );
}
