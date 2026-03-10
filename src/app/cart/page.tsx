'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2, ShoppingBag, CreditCard, AlertTriangle, ArrowLeft, Plus, Minus } from 'lucide-react';
import Header from '@/components/layout/Header';
import { useCartStore, getCustomizationKey } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import { ordersApi } from '@/lib/api';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function CartPage() {
  const {items,removeItem,updateQuantity,clearCart,getSubtotal,getTax,getTotal} = useCartStore();
  const {user} = useAuthStore();
  const router = useRouter();
  const [showPayment, setShowPayment] = useState(false);
  const [loading, setLoading] = useState(false);
  const [paymentForm, setPaymentForm] = useState({cardNumber:'',expiryDate:'',cvv:'',cardholderName:''});
  const [placedOrder, setPlacedOrder] = useState<string|null>(null);

  const fmtCard  = (v:string) => v.replace(/\D/g,'').slice(0,16).replace(/(.{4})/g,'$1 ').trim();
  const fmtExpiry= (v:string) => { const d=v.replace(/\D/g,'').slice(0,4); return d.length>=2?`${d.slice(0,2)}/${d.slice(2)}`:d; };

  const handlePlaceOrder = async () => {
    if (!user) { router.push('/auth'); return; }
    setLoading(true);
    try {
      const order = await ordersApi.createOrder({items:items.map(i=>({menuItemId:i.menuItemId,quantity:i.quantity,selectedCustomizations:i.selectedCustomizations,specialInstructions:i.specialInstructions}))});
      const payment = await ordersApi.processPayment({orderId:order.id,...paymentForm});
      if (payment.success) { clearCart(); setPlacedOrder(order.id); toast.success(`Payment confirmed! ${payment.transactionId}`); }
      else toast.error(payment.message);
    } catch(err:any) { toast.error(err.response?.data?.message||'Failed to place order'); }
    finally { setLoading(false); }
  };

  if (placedOrder) return (
    <div style={{minHeight:'100vh',background:'var(--cream-100)'}}>
      <Header />
      <div style={{maxWidth:520,margin:'0 auto',padding:'80px 24px',textAlign:'center'}}>
        <div style={{width:80,height:80,background:'var(--sage-100)',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 24px',fontSize:36,boxShadow:'0 4px 20px rgba(93,136,78,.2)'}}>✓</div>
        <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:32,fontWeight:700,color:'var(--espresso-900)',marginBottom:8}}>Order Placed!</h2>
        <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:15,color:'var(--espresso-500)',marginBottom:32,lineHeight:1.6}}>Your order has been received by the kitchen. Track it in real time below.</p>
        <div style={{display:'flex',flexDirection:'column',gap:10,alignItems:'center'}}>
          <Link href={`/orders/${placedOrder}`} className="btn-gold" style={{width:220,justifyContent:'center'}}>Track My Order</Link>
          <Link href="/menu" className="btn-secondary" style={{width:220,justifyContent:'center'}}>Continue Browsing</Link>
        </div>
      </div>
    </div>
  );

  return (
    <div style={{minHeight:'100vh',background:'var(--cream-100)'}}>
      <Header />
      <div style={{maxWidth:1100,margin:'0 auto',padding:'32px 24px'}}>
        <Link href="/menu" style={{display:'inline-flex',alignItems:'center',gap:6,color:'var(--espresso-400)',fontFamily:"'DM Sans',sans-serif",fontSize:13,textDecoration:'none',marginBottom:24,transition:'color 0.2s'}}>
          <ArrowLeft size={15}/>Back to Menu
        </Link>

        <h1 style={{fontFamily:"'Playfair Display',serif",fontSize:36,fontWeight:800,color:'var(--espresso-900)',marginBottom:28}}>Your Cart</h1>

        {items.length===0 ? (
          <div style={{textAlign:'center',padding:'80px 0'}}>
            <div style={{width:80,height:80,background:'var(--cream-200)',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 20px'}}>
              <ShoppingBag size={36} color="var(--espresso-200)" />
            </div>
            <p style={{fontFamily:"'Playfair Display',serif",fontSize:26,color:'var(--espresso-300)',marginBottom:8}}>Your cart is empty</p>
            <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:14,color:'var(--espresso-400)',marginBottom:24}}>Add something delicious from the menu</p>
            <Link href="/menu" className="btn-primary">Browse Menu</Link>
          </div>
        ) : (
          <div style={{display:'grid',gridTemplateColumns:'1fr 340px',gap:28,alignItems:'start'}}>
            {/* Items */}
            <div style={{display:'flex',flexDirection:'column',gap:12}}>
              {items.map(item=>{
                const custKey = getCustomizationKey(item.selectedCustomizations);
                return (
                  <div key={`${item.menuItemId}-${custKey}`} style={{background:'#fff',borderRadius:14,border:'1.5px solid var(--cream-300)',padding:'16px 18px',display:'flex',gap:14,boxShadow:'var(--shadow-sm)'}}>
                    <img src={item.menuItem.imageUrl} alt={item.menuItem.name} style={{width:76,height:76,objectFit:'cover',borderRadius:10,flexShrink:0}}
                      onError={e=>{(e.target as HTMLImageElement).src='https://images.unsplash.com/photo-1546793665-c74683f339c1?w=100';}} />
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',gap:8,marginBottom:4}}>
                        <h3 style={{fontFamily:"'Playfair Display',serif",fontSize:16,fontWeight:600,color:'var(--espresso-900)'}}>{item.menuItem.name}</h3>
                        <button onClick={()=>removeItem(item.menuItemId,custKey)} style={{padding:4,background:'none',border:'none',cursor:'pointer',color:'var(--espresso-200)',transition:'color 0.2s',flexShrink:0}}
                          onMouseEnter={e=>(e.currentTarget.style.color='#ef4444')}
                          onMouseLeave={e=>(e.currentTarget.style.color='var(--espresso-200)')}>
                          <Trash2 size={15}/>
                        </button>
                      </div>
                      {item.selectedCustomizations.length>0&&<p style={{fontFamily:"'DM Mono',monospace",fontSize:11,color:'var(--espresso-400)',marginBottom:3}}>{item.selectedCustomizations.map(c=>{const cust=item.menuItem.customizations.find(mc=>mc.id===c.customizationId);const opt=cust?.options.find(o=>o.id===c.optionId);return opt?.label;}).filter(Boolean).join(' · ')}</p>}
                      {item.specialInstructions&&<p style={{fontFamily:"'DM Sans',sans-serif",fontSize:12,color:'var(--espresso-400)',fontStyle:'italic',marginBottom:4}}>"{item.specialInstructions}"</p>}
                      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginTop:8}}>
                        <div style={{display:'flex',alignItems:'center',gap:2,background:'var(--cream-100)',borderRadius:9,padding:3,border:'1px solid var(--cream-300)'}}>
                          <button className="qty-btn" onClick={()=>updateQuantity(item.menuItemId,custKey,item.quantity-1)} style={{width:28,height:28}}><Minus size={11}/></button>
                          <span style={{width:28,textAlign:'center',fontFamily:"'DM Mono',monospace",fontSize:13,fontWeight:500,color:'var(--espresso-800)'}}>{item.quantity}</span>
                          <button className="qty-btn" onClick={()=>updateQuantity(item.menuItemId,custKey,item.quantity+1)} style={{width:28,height:28}}><Plus size={11}/></button>
                        </div>
                        <span style={{fontFamily:"'DM Mono',monospace",fontSize:15,fontWeight:600,color:'var(--espresso-800)'}}>${(item.unitPrice*item.quantity).toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Summary */}
            <div style={{background:'#fff',borderRadius:16,border:'1.5px solid var(--cream-300)',padding:24,boxShadow:'var(--shadow-md)',position:'sticky',top:80}}>
              <h3 style={{fontFamily:"'Playfair Display',serif",fontSize:20,fontWeight:700,color:'var(--espresso-900)',marginBottom:20}}>Order Summary</h3>
              <div style={{display:'flex',flexDirection:'column',gap:10,marginBottom:16}}>
                {[['Subtotal',`$${getSubtotal().toFixed(2)}`],['Tax (10%)',`$${getTax().toFixed(2)}`]].map(([l,v])=>(
                  <div key={l} style={{display:'flex',justifyContent:'space-between',fontFamily:"'DM Sans',sans-serif",fontSize:14,color:'var(--espresso-500)'}}>
                    <span>{l}</span><span style={{fontFamily:"'DM Mono',monospace"}}>{v}</span>
                  </div>
                ))}
                <div style={{borderTop:'1.5px solid var(--cream-300)',paddingTop:12,display:'flex',justifyContent:'space-between',fontFamily:"'Playfair Display',serif",fontSize:18,fontWeight:700,color:'var(--espresso-900)'}}>
                  <span>Total</span><span style={{fontFamily:"'DM Mono',monospace"}}>${getTotal().toFixed(2)}</span>
                </div>
              </div>
              <button onClick={()=>setShowPayment(true)} className="btn-gold" style={{width:'100%',justifyContent:'center',gap:8,marginBottom:10}}>
                <CreditCard size={16}/>Proceed to Payment
              </button>
              <button onClick={()=>{if(confirm('Clear cart?'))clearCart();}} style={{width:'100%',padding:'8px',background:'none',border:'none',cursor:'pointer',fontFamily:"'DM Sans',sans-serif",fontSize:13,color:'var(--espresso-300)',transition:'color 0.2s'}}
                onMouseEnter={e=>(e.currentTarget.style.color='#ef4444')}
                onMouseLeave={e=>(e.currentTarget.style.color='var(--espresso-300)')}>
                Clear Cart
              </button>
            </div>
          </div>
        )}

        {/* Payment Modal */}
        {showPayment && (
          <div className="modal-backdrop" onClick={e=>{if(e.target===e.currentTarget)setShowPayment(false)}}>
            <div className="modal-box">
              <h3 style={{fontFamily:"'Playfair Display',serif",fontSize:24,fontWeight:700,color:'var(--espresso-900)',marginBottom:4}}>Payment</h3>
              <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:13,color:'var(--espresso-500)',marginBottom:20}}>
                Total: <span style={{fontFamily:"'DM Mono',monospace",fontWeight:700,color:'var(--espresso-900)',fontSize:15}}>${getTotal().toFixed(2)}</span>
              </p>

              <div className="info-box info-box-amber" style={{marginBottom:20}}>
                <AlertTriangle size={15} style={{flexShrink:0,marginTop:1}}/>
                <span>Mock payment — any card works. Cards ending in <strong>0000</strong> will decline.</span>
              </div>

              <div style={{display:'flex',flexDirection:'column',gap:14}}>
                {[
                  {label:'Cardholder Name',val:paymentForm.cardholderName,key:'cardholderName',placeholder:'John Doe',type:'text'},
                  {label:'Card Number',val:paymentForm.cardNumber,key:'cardNumber',placeholder:'4111 1111 1111 1234',type:'text'},
                ].map(f=>(
                  <div key={f.key}>
                    <label style={{display:'block',fontSize:12,fontWeight:500,color:'var(--espresso-600)',marginBottom:6,fontFamily:"'DM Sans',sans-serif"}}>{f.label}</label>
                    <input className="input" type={f.type} value={f.val} placeholder={f.placeholder}
                      onChange={e=>setPaymentForm(p=>({...p,[f.key]:f.key==='cardNumber'?fmtCard(e.target.value):e.target.value}))} maxLength={f.key==='cardNumber'?19:undefined} />
                  </div>
                ))}
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:14}}>
                  <div>
                    <label style={{display:'block',fontSize:12,fontWeight:500,color:'var(--espresso-600)',marginBottom:6,fontFamily:"'DM Sans',sans-serif"}}>Expiry</label>
                    <input className="input" value={paymentForm.expiryDate} placeholder="MM/YY" maxLength={5} onChange={e=>setPaymentForm(p=>({...p,expiryDate:fmtExpiry(e.target.value)}))} style={{fontFamily:"'DM Mono',monospace"}} />
                  </div>
                  <div>
                    <label style={{display:'block',fontSize:12,fontWeight:500,color:'var(--espresso-600)',marginBottom:6,fontFamily:"'DM Sans',sans-serif"}}>CVV</label>
                    <input className="input" value={paymentForm.cvv} placeholder="123" maxLength={4} onChange={e=>setPaymentForm(p=>({...p,cvv:e.target.value.replace(/\D/g,'').slice(0,4)}))} style={{fontFamily:"'DM Mono',monospace"}} />
                  </div>
                </div>
              </div>

              <div style={{display:'flex',gap:10,marginTop:24}}>
                <button onClick={()=>setShowPayment(false)} className="btn-secondary" style={{flex:1,justifyContent:'center'}} disabled={loading}>Cancel</button>
                <button onClick={handlePlaceOrder} disabled={loading||!paymentForm.cardNumber||!paymentForm.cardholderName} className="btn-gold" style={{flex:1,justifyContent:'center'}}>
                  {loading?'Processing…':`Pay $${getTotal().toFixed(2)}`}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
