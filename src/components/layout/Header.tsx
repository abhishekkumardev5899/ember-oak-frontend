'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ShoppingCart, ChefHat, LogOut, UtensilsCrossed } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';
import toast from 'react-hot-toast';

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();
  const itemCount = useCartStore((s) => s.getItemCount());

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    router.push('/auth');
  };

  const navLinks = [
    { href: '/menu', label: 'Menu' },
    { href: '/orders', label: 'My Orders' },
  ];

  return (
    <header style={{
      position:'sticky',top:0,zIndex:40,
      background:'linear-gradient(135deg,var(--espresso-950) 0%,var(--espresso-900) 100%)',
      borderBottom:'1px solid rgba(255,255,255,0.07)',
      boxShadow:'0 2px 20px rgba(0,0,0,0.4)',
    }}>
      <div style={{maxWidth:1280,margin:'0 auto',padding:'0 24px'}}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',height:64}}>

          <Link href="/" style={{display:'flex',alignItems:'center',gap:10,textDecoration:'none'}}>
            <div style={{
              width:36,height:36,
              background:'linear-gradient(135deg,var(--gold-400),var(--gold-600))',
              borderRadius:10,display:'flex',alignItems:'center',justifyContent:'center',
              boxShadow:'0 2px 8px rgba(212,169,67,.4)',
            }}>
              <UtensilsCrossed size={18} color="white" />
            </div>
            <span style={{fontFamily:"'Playfair Display',serif",fontSize:20,fontWeight:700,color:'var(--cream-100)'}}>
              Ember <span style={{color:'var(--gold-400)'}}>{'&'}</span> Oak
            </span>
          </Link>

          {isAuthenticated && user?.role === 'CUSTOMER' && (
            <nav style={{display:'flex',alignItems:'center',gap:4}}>
              {navLinks.map((link) => {
                const active = pathname?.startsWith(link.href);
                return (
                  <Link key={link.href} href={link.href} style={{
                    padding:'6px 14px',borderRadius:8,
                    fontFamily:"'DM Sans',sans-serif",fontSize:14,fontWeight:500,
                    textDecoration:'none',
                    color:active?'var(--gold-300)':'rgba(253,249,237,0.7)',
                    background:active?'rgba(212,169,67,0.12)':'transparent',
                    transition:'all 0.2s',
                  }}>{link.label}</Link>
                );
              })}
            </nav>
          )}

          <div style={{display:'flex',alignItems:'center',gap:8}}>
            {isAuthenticated ? (
              <>
                {user?.role === 'ADMIN' && (
                  <Link href="/kitchen" style={{
                    display:'flex',alignItems:'center',gap:6,padding:'7px 14px',
                    background:'linear-gradient(135deg,var(--gold-400),var(--gold-600))',
                    color:'var(--espresso-950)',borderRadius:9,fontSize:13,fontWeight:600,
                    fontFamily:"'DM Sans',sans-serif",textDecoration:'none',
                    boxShadow:'0 2px 8px rgba(184,135,26,.35)',
                  }}>
                    <ChefHat size={15} />Kitchen
                  </Link>
                )}
                {user?.role === 'CUSTOMER' && (
                  <Link href="/cart" style={{position:'relative',padding:8,color:'rgba(253,249,237,0.8)',textDecoration:'none'}}>
                    <ShoppingCart size={20} />
                    {itemCount > 0 && (
                      <span style={{
                        position:'absolute',top:2,right:2,
                        background:'linear-gradient(135deg,var(--gold-400),var(--gold-600))',
                        color:'var(--espresso-950)',fontSize:10,fontWeight:700,
                        width:18,height:18,borderRadius:'50%',
                        display:'flex',alignItems:'center',justifyContent:'center',
                        fontFamily:"'DM Mono',monospace",
                      }}>{itemCount > 9 ? '9+' : itemCount}</span>
                    )}
                  </Link>
                )}
                <div style={{width:1,height:24,background:'rgba(255,255,255,0.12)',margin:'0 4px'}} />
                <div style={{display:'flex',alignItems:'center',gap:8}}>
                  <div style={{
                    width:30,height:30,background:'rgba(255,255,255,0.1)',borderRadius:'50%',
                    display:'flex',alignItems:'center',justifyContent:'center',
                    fontFamily:"'Playfair Display',serif",fontSize:13,color:'var(--cream-100)',fontWeight:600,
                  }}>{user?.name?.[0]?.toUpperCase()}</div>
                  <span style={{fontSize:13,color:'rgba(253,249,237,0.6)',fontFamily:"'DM Sans',sans-serif"}}>
                    {user?.name?.split(' ')[0]}
                  </span>
                  <button onClick={handleLogout} style={{padding:6,background:'none',border:'none',color:'rgba(253,249,237,0.5)',cursor:'pointer',borderRadius:6}}>
                    <LogOut size={16} />
                  </button>
                </div>
              </>
            ) : (
              <Link href="/auth" className="btn-gold" style={{fontSize:13,padding:'8px 18px'}}>Sign In</Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
