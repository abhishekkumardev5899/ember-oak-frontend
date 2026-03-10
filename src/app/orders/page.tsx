'use client';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { ArrowRight, Package } from 'lucide-react';
import Header from '@/components/layout/Header';
import { ordersApi } from '@/lib/api';
import { Order, OrderStatus } from '@/types';

const S_STYLE: Record<OrderStatus,{bg:string;color:string}> = {
  [OrderStatus.RECEIVED]: {bg:'#eff6ff',color:'#1d4ed8'},
  [OrderStatus.PREPARING]:{bg:'#fffbeb',color:'#b45309'},
  [OrderStatus.READY]:    {bg:'#f0fdf4',color:'#15803d'},
  [OrderStatus.COMPLETED]:{bg:'var(--cream-200)',color:'var(--espresso-600)'},
};

export default function OrdersPage() {
  const {data:orders=[],isLoading} = useQuery<Order[]>({queryKey:['my-orders'],queryFn:ordersApi.getMyOrders,refetchInterval:15_000});

  return (
    <div style={{minHeight:'100vh',background:'var(--cream-100)'}}>
      <Header />
      <div className="page-header">
        <div style={{maxWidth:800,margin:'0 auto',padding:'0 24px',position:'relative',zIndex:1}}>
          <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:8}}>
            <div style={{height:1,width:32,background:'var(--gold-400)',opacity:0.7}} />
            <span style={{fontFamily:"'DM Mono',monospace",fontSize:10,color:'var(--gold-400)',letterSpacing:'0.15em',textTransform:'uppercase'}}>Order History</span>
          </div>
          <h1 style={{fontFamily:"'Playfair Display',serif",fontSize:40,fontWeight:800,color:'var(--cream-50)'}}>My Orders</h1>
          <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:14,color:'rgba(253,249,237,0.5)',marginTop:6}}>{orders.length} order{orders.length!==1?'s':''} total</p>
        </div>
      </div>

      <div style={{maxWidth:800,margin:'0 auto',padding:'32px 24px'}}>
        {isLoading ? (
          <div style={{display:'flex',flexDirection:'column',gap:10}}>
            {[...Array(3)].map((_,i)=><div key={i} className="skeleton" style={{height:88,borderRadius:14}}/>)}
          </div>
        ) : orders.length===0 ? (
          <div style={{textAlign:'center',padding:'80px 0'}}>
            <div style={{width:80,height:80,background:'var(--cream-200)',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 20px'}}>
              <Package size={36} color="var(--espresso-200)"/>
            </div>
            <p style={{fontFamily:"'Playfair Display',serif",fontSize:26,color:'var(--espresso-300)',marginBottom:8}}>No orders yet</p>
            <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:14,color:'var(--espresso-400)',marginBottom:24}}>Your order history will appear here</p>
            <Link href="/menu" className="btn-primary">Browse Menu</Link>
          </div>
        ) : (
          <div style={{display:'flex',flexDirection:'column',gap:10}} className="stagger">
            {orders.map(order=>{
              const {bg,color} = S_STYLE[order.status];
              return (
                <Link key={order.id} href={`/orders/${order.id}`} className="order-card animate-fade-in" style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'16px 20px',textDecoration:'none',gap:12}}>
                  <div style={{display:'flex',alignItems:'center',gap:16}}>
                    <div style={{width:44,height:44,borderRadius:12,background:'var(--cream-100)',border:'1px solid var(--cream-300)',display:'flex',alignItems:'center',justifyContent:'center',fontFamily:"'DM Mono',monospace",fontSize:11,fontWeight:600,color:'var(--espresso-500)',flexShrink:0,textAlign:'center',padding:2}}>
                      #{order.id.slice(0,6).toUpperCase()}
                    </div>
                    <div>
                      <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:4,flexWrap:'wrap'}}>
                        <span style={{display:'inline-flex',alignItems:'center',padding:'3px 8px',borderRadius:99,background:bg,color,fontFamily:"'DM Mono',monospace",fontSize:10,fontWeight:500,letterSpacing:'0.06em',textTransform:'uppercase'}}>{order.status.replace('_',' ')}</span>
                        {order.paymentStatus==='PAID'&&<span style={{display:'inline-flex',alignItems:'center',padding:'3px 8px',borderRadius:99,background:'#f0fdf4',color:'#15803d',fontFamily:"'DM Mono',monospace",fontSize:10,fontWeight:500,textTransform:'uppercase'}}>PAID</span>}
                      </div>
                      <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:13,color:'var(--espresso-500)'}}>
                        {order.items.length} item{order.items.length!==1?'s':''} ·{' '}
                        <span style={{fontFamily:"'DM Mono',monospace",fontWeight:600,color:'var(--espresso-800)'}}>${order.total.toFixed(2)}</span>
                        {' '}· {new Date(order.createdAt).toLocaleDateString()}{' '}
                        <span style={{color:'var(--espresso-400)'}}>{new Date(order.createdAt).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</span>
                      </p>
                    </div>
                  </div>
                  <ArrowRight size={18} color="var(--espresso-300)" style={{flexShrink:0,transition:'transform 0.2s'}}/>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
