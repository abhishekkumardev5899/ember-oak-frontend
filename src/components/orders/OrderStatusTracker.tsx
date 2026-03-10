'use client';
import { OrderStatus, StatusHistoryEntry } from '@/types';

const STEPS = [
  {status:OrderStatus.RECEIVED,  label:'Received',  emoji:'📋', desc:'Order queued'},
  {status:OrderStatus.PREPARING, label:'Preparing', emoji:'👨‍🍳', desc:'In the kitchen'},
  {status:OrderStatus.READY,     label:'Ready',     emoji:'✅', desc:'Awaiting pickup'},
  {status:OrderStatus.COMPLETED, label:'Completed', emoji:'🎉', desc:'Enjoy!'},
];
const IDX: Record<OrderStatus,number> = {
  [OrderStatus.RECEIVED]:0,[OrderStatus.PREPARING]:1,[OrderStatus.READY]:2,[OrderStatus.COMPLETED]:3
};

const STATUS_STYLE: Record<OrderStatus,{bg:string;color:string;msg:string}> = {
  [OrderStatus.RECEIVED]:  {bg:'#eff6ff',color:'#1d4ed8',msg:'⏳ Your order has been received and is in the queue'},
  [OrderStatus.PREPARING]: {bg:'#fffbeb',color:'#b45309',msg:'🔥 Our chefs are preparing your meal right now'},
  [OrderStatus.READY]:     {bg:'#f0fdf4',color:'#15803d',msg:'🔔 Your order is ready! Please collect it'},
  [OrderStatus.COMPLETED]: {bg:'var(--cream-200)',color:'var(--espresso-700)',msg:'🎉 Enjoy your meal! Thank you for dining with us'},
};

export default function OrderStatusTracker({status,history}:{status:OrderStatus;history:StatusHistoryEntry[]}) {
  const ci = IDX[status];
  const {bg,color,msg} = STATUS_STYLE[status];

  return (
    <div>
      {/* Steps */}
      <div style={{position:'relative',display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:24}}>
        {/* Background track */}
        <div style={{position:'absolute',top:20,left:0,right:0,height:2,background:'var(--cream-300)',zIndex:0}} />
        {/* Progress fill */}
        <div style={{position:'absolute',top:20,left:0,height:2,background:'linear-gradient(90deg,var(--espresso-700),var(--espresso-500))',zIndex:1,transition:'width 0.7s cubic-bezier(.16,1,.3,1)',width:`${(ci/(STEPS.length-1))*100}%`}} />

        {STEPS.map((step,i)=>{
          const done = i<ci, cur = i===ci;
          const hist = history.find(h=>h.status===step.status);
          return (
            <div key={step.status} style={{position:'relative',zIndex:2,display:'flex',flexDirection:'column',alignItems:'center',flex:1}}>
              <div style={{
                width:40,height:40,borderRadius:'50%',
                display:'flex',alignItems:'center',justifyContent:'center',
                border:`2.5px solid ${done?'var(--espresso-700)':cur?'var(--espresso-500)':'var(--cream-300)'}`,
                background:done?'var(--espresso-800)':cur?'#fff':'#fff',
                boxShadow:cur?'0 0 0 4px rgba(var(--espresso-500),0.15),var(--shadow-md)':'none',
                fontSize:18,
                transition:'all 0.4s',
              }}>
                {done ? <span style={{color:'var(--cream-100)',fontSize:14,fontWeight:700}}>✓</span> : step.emoji}
              </div>
              <div style={{marginTop:8,textAlign:'center'}}>
                <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:12,fontWeight:cur?700:500,color:cur?'var(--espresso-900)':done?'var(--espresso-600)':'var(--espresso-300)',lineHeight:1.3}}>{step.label}</p>
                {hist&&<p style={{fontFamily:"'DM Mono',monospace",fontSize:10,color:'var(--espresso-400)',marginTop:2}}>{new Date(hist.timestamp).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</p>}
              </div>
            </div>
          );
        })}
      </div>

      {/* Status message */}
      <div style={{padding:'12px 16px',borderRadius:10,background:bg,border:`1px solid ${color}22`,textAlign:'center',fontFamily:"'DM Sans',sans-serif",fontSize:14,fontWeight:500,color}}>
        {msg}
      </div>
    </div>
  );
}
