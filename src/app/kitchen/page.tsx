'use client';
import { useState, useCallback, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ChefHat, RefreshCw, Clock } from 'lucide-react';
import Header from '@/components/layout/Header';
import { ordersApi } from '@/lib/api';
import { useKitchenSocket } from '@/lib/socket';
import { Order, OrderStatus } from '@/types';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/store/authStore';
import { useRouter } from 'next/navigation';

const NEXT: Partial<Record<OrderStatus,OrderStatus>> = {
  [OrderStatus.RECEIVED]:OrderStatus.PREPARING,
  [OrderStatus.PREPARING]:OrderStatus.READY,
  [OrderStatus.READY]:OrderStatus.COMPLETED,
};
const NEXT_LABEL: Partial<Record<OrderStatus,string>> = {
  [OrderStatus.RECEIVED]:'🔥 Start Preparing',
  [OrderStatus.PREPARING]:'✅ Mark Ready',
  [OrderStatus.READY]:'🎉 Complete',
};
const CARD_STYLE: Record<OrderStatus,{border:string;bg:string;badge:string;badgeColor:string}> = {
  [OrderStatus.RECEIVED]: {border:'#3b82f6',bg:'linear-gradient(to right,#eff6ff,#fff)',badge:'#dbeafe',badgeColor:'#1d4ed8'},
  [OrderStatus.PREPARING]:{border:'#f59e0b',bg:'linear-gradient(to right,#fffbeb,#fff)',badge:'#fef3c7',badgeColor:'#b45309'},
  [OrderStatus.READY]:    {border:'var(--sage-400)',bg:'linear-gradient(to right,var(--sage-100),#fff)',badge:'var(--sage-200)',badgeColor:'var(--sage-500)'},
  [OrderStatus.COMPLETED]:{border:'var(--espresso-200)',bg:'linear-gradient(to right,var(--cream-100),#fff)',badge:'var(--cream-200)',badgeColor:'var(--espresso-500)'},
};

export default function KitchenPage() {
  const { user, isAuthenticated } = useAuthStore();
  const router = useRouter();
  const qc = useQueryClient();
  const [updating, setUpdating] = useState<string|null>(null);

  // Guard — all hooks must be called before any early return
  useEffect(() => {
    if (!isAuthenticated) { router.push('/auth'); return; }
    if (user?.role !== 'ADMIN') {
      toast.error('Kitchen access is for admins only');
      router.push('/menu');
    }
  }, [isAuthenticated, user, router]);

  const {data:orders=[],isLoading,refetch} = useQuery<Order[]>({
    queryKey:['kitchen-orders'],
    queryFn:ordersApi.getAllOrders,
    refetchInterval:30_000,
    enabled: isAuthenticated && user?.role === 'ADMIN',
  });

  const onCreated = useCallback((o:Order)=>{
    qc.setQueryData<Order[]>(['kitchen-orders'],prev=>{
      if(!prev) return [o];
      if(prev.find(x=>x.id===o.id)) return prev;
      toast(`🔔 New order from ${o.customerName}`,{duration:4000});
      return [o,...prev];
    });
  },[qc]);

  const onUpdated = useCallback((o:Order)=>{
    qc.setQueryData<Order[]>(['kitchen-orders'],prev=>prev?.map(x=>x.id===o.id?o:x)||prev);
  },[qc]);

  useKitchenSocket(onCreated,onUpdated);

  const updateStatus = async (id:string,status:OrderStatus)=>{
    setUpdating(id);
    try { await ordersApi.updateOrderStatus(id,status); toast.success(`→ ${status}`); }
    catch(e:any){ toast.error(e.response?.data?.message||'Error'); }
    finally { setUpdating(null); }
  };

  // Render nothing while redirecting
  if (!isAuthenticated || user?.role !== 'ADMIN') {
    return (
      <div style={{minHeight:'100vh',background:'var(--espresso-950)',display:'flex',alignItems:'center',justifyContent:'center'}}>
        <div style={{width:40,height:40,border:'3px solid rgba(255,255,255,0.1)',borderTopColor:'var(--gold-400)',borderRadius:'50%',animation:'spin 0.8s linear infinite'}} />
      </div>
    );
  }

  const active = orders.filter(o=>o.status!==OrderStatus.COMPLETED);
  const done   = orders.filter(o=>o.status===OrderStatus.COMPLETED);

  const stats = [
    {label:'New',count:orders.filter(o=>o.status===OrderStatus.RECEIVED).length,color:'#60a5fa'},
    {label:'Preparing',count:orders.filter(o=>o.status===OrderStatus.PREPARING).length,color:'#fbbf24'},
    {label:'Ready',count:orders.filter(o=>o.status===OrderStatus.READY).length,color:'var(--sage-400)'},
    {label:'Done Today',count:done.length,color:'var(--espresso-300)'},
  ];

  const renderCard = (order:Order)=>{
    const {border,bg,badge,badgeColor} = CARD_STYLE[order.status];
    const elapsed = Math.floor((Date.now()-new Date(order.createdAt).getTime())/60000);
    return (
      <div key={order.id} style={{borderRadius:14,border:`1.5px solid ${border}30`,borderLeft:`4px solid ${border}`,background:bg,padding:'16px 18px',boxShadow:'var(--shadow-sm)',display:'flex',flexDirection:'column',gap:12}}>
        <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',gap:8}}>
          <div>
            <span style={{fontFamily:"'DM Mono',monospace",fontSize:13,fontWeight:700,color:'var(--espresso-900)'}}>#{order.id.slice(0,8).toUpperCase()}</span>
            <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:13,color:'var(--espresso-600)',marginTop:2}}>{order.customerName}</p>
          </div>
          <div style={{display:'flex',flexDirection:'column',alignItems:'flex-end',gap:4}}>
            <span style={{display:'inline-flex',alignItems:'center',padding:'3px 8px',borderRadius:99,background:badge,color:badgeColor,fontFamily:"'DM Mono',monospace",fontSize:10,fontWeight:600,letterSpacing:'0.06em',textTransform:'uppercase'}}>{order.status.replace('_',' ')}</span>
            <span style={{display:'flex',alignItems:'center',gap:3,fontFamily:"'DM Mono',monospace",fontSize:10,color:elapsed>15?'#ef4444':'var(--espresso-400)'}}>
              <Clock size={10}/>{elapsed}m ago
            </span>
          </div>
        </div>

        <div style={{background:'rgba(255,255,255,0.7)',borderRadius:8,padding:'8px 10px',display:'flex',flexDirection:'column',gap:4}}>
          {order.items.map(item=>(
            <div key={item.id} style={{display:'flex',justifyContent:'space-between',gap:8}}>
              <span style={{fontFamily:"'DM Sans',sans-serif",fontSize:13,color:'var(--espresso-700)'}}>
                <span style={{fontFamily:"'DM Mono',monospace",fontWeight:700,color:'var(--espresso-900)'}}>{item.quantity}×</span> {item.menuItemName}
              </span>
              {item.specialInstructions&&<span style={{fontFamily:"'DM Sans',sans-serif",fontSize:11,color:'var(--espresso-400)',fontStyle:'italic',textAlign:'right',flexShrink:0}}>"{item.specialInstructions}"</span>}
            </div>
          ))}
        </div>

        {order.specialInstructions&&(
          <div className="info-box info-box-amber" style={{padding:'8px 10px',fontSize:12}}>
            📝 {order.specialInstructions}
          </div>
        )}

        {NEXT[order.status]&&(
          <button onClick={()=>updateStatus(order.id,NEXT[order.status]!)} disabled={updating===order.id} style={{
            width:'100%',padding:'10px',borderRadius:10,border:`1.5px solid ${border}`,
            background:`${border}18`,color:badgeColor,cursor:'pointer',
            fontFamily:"'DM Sans',sans-serif",fontSize:13,fontWeight:700,
            transition:'all 0.2s',opacity:updating===order.id?0.6:1,
          }}>
            {updating===order.id?'Updating…':NEXT_LABEL[order.status]}
          </button>
        )}
      </div>
    );
  };

  return (
    <div style={{minHeight:'100vh',background:'var(--espresso-950)'}}>
      <Header/>
      <div style={{maxWidth:1280,margin:'0 auto',padding:'32px 24px'}}>

        <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',marginBottom:28,flexWrap:'wrap',gap:12}}>
          <div style={{display:'flex',alignItems:'center',gap:14}}>
            <div style={{width:52,height:52,background:'linear-gradient(135deg,var(--gold-400),var(--gold-600))',borderRadius:14,display:'flex',alignItems:'center',justifyContent:'center',boxShadow:'0 4px 16px rgba(212,169,67,.4)'}}>
              <ChefHat size={26} color="white"/>
            </div>
            <div>
              <h1 style={{fontFamily:"'Playfair Display',serif",fontSize:28,fontWeight:800,color:'var(--cream-100)'}}>Kitchen Dashboard</h1>
              <div style={{display:'flex',alignItems:'center',gap:6,marginTop:3}}>
                <span style={{width:7,height:7,borderRadius:'50%',background:'var(--sage-400)',display:'inline-block',animation:'pulseDot 2s ease-in-out infinite'}}/>
                <span style={{fontFamily:"'DM Mono',monospace",fontSize:11,color:'var(--sage-400)',letterSpacing:'0.05em'}}>LIVE UPDATES ACTIVE</span>
              </div>
            </div>
          </div>
          <button onClick={()=>refetch()} style={{display:'flex',alignItems:'center',gap:6,padding:'10px 16px',background:'rgba(255,255,255,0.06)',border:'1px solid rgba(255,255,255,0.12)',borderRadius:10,color:'rgba(253,249,237,0.7)',fontFamily:"'DM Sans',sans-serif",fontSize:13,cursor:'pointer',transition:'all 0.2s'}}>
            <RefreshCw size={14}/>Refresh
          </button>
        </div>

        {/* Stats */}
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))',gap:12,marginBottom:28}}>
          {stats.map(({label,count,color})=>(
            <div key={label} style={{background:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.09)',borderRadius:14,padding:'16px 18px'}}>
              <div style={{fontFamily:"'Playfair Display',serif",fontSize:34,fontWeight:800,color,lineHeight:1}}>{count}</div>
              <div style={{fontFamily:"'DM Sans',sans-serif",fontSize:12,color:'rgba(253,249,237,0.4)',marginTop:4}}>{label}</div>
            </div>
          ))}
        </div>

        {isLoading ? (
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))',gap:14}}>
            {[...Array(6)].map((_,i)=>(
              <div key={i} style={{height:200,background:'rgba(255,255,255,0.04)',borderRadius:14,backgroundImage:'linear-gradient(90deg,rgba(255,255,255,0.03) 25%,rgba(255,255,255,0.07) 50%,rgba(255,255,255,0.03) 75%)',backgroundSize:'200% 100%',animation:'shimmer 1.5s infinite'}}/>
            ))}
          </div>
        ) : (
          <>
            {active.length>0 ? (
              <div style={{marginBottom:36}}>
                <p style={{fontFamily:"'Playfair Display',serif",fontSize:18,fontWeight:700,color:'var(--cream-200)',marginBottom:14}}>Active Orders ({active.length})</p>
                <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))',gap:14}}>
                  {active.map(renderCard)}
                </div>
              </div>
            ) : (
              <div style={{textAlign:'center',padding:'60px 0',color:'rgba(253,249,237,0.25)'}}>
                <ChefHat size={56} style={{margin:'0 auto 16px'}}/>
                <p style={{fontFamily:"'Playfair Display',serif",fontSize:22}}>All caught up!</p>
                <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:13,marginTop:6}}>No active orders at the moment.</p>
              </div>
            )}
            {done.length>0&&(
              <div>
                <p style={{fontFamily:"'Playfair Display',serif",fontSize:18,fontWeight:700,color:'rgba(253,249,237,0.3)',marginBottom:14}}>Completed ({done.length})</p>
                <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))',gap:14,opacity:0.55}}>
                  {done.slice(0,6).map(renderCard)}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
