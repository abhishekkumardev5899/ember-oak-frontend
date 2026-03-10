'use client';
import { useState } from 'react';
import { Clock, ShoppingBag, ChevronDown, Minus, Plus } from 'lucide-react';
import { MenuItem, DietaryPreference, SelectedCustomization } from '@/types';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

interface Props { item: MenuItem }

const DIETARY: Record<DietaryPreference,{icon:string;label:string}> = {
  [DietaryPreference.VEGETARIAN]: {icon:'🌿',label:'Vegetarian'},
  [DietaryPreference.VEGAN]:       {icon:'🌱',label:'Vegan'},
  [DietaryPreference.GLUTEN_FREE]: {icon:'🌾',label:'Gluten-Free'},
  [DietaryPreference.NONE]:        {icon:'',label:''},
};

export default function MenuItemCard({item}: Props) {
  const [expanded, setExpanded] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [selected, setSelected] = useState<Record<string,SelectedCustomization>>({});
  const [note, setNote] = useState('');
  const addItem = useCartStore(s=>s.addItem);
  const {isAuthenticated} = useAuthStore();
  const router = useRouter();

  const totalPrice = item.price + Object.values(selected).reduce((s,c)=>s+c.priceModifier,0);

  const handleAdd = () => {
    if (!isAuthenticated) { toast.error('Please sign in to order'); router.push('/auth'); return; }
    if (!item.isAvailable) { toast.error('Item is currently unavailable'); return; }
    addItem(item, quantity, Object.values(selected), note||undefined);
    toast.success(`${item.name} added!`);
    setExpanded(false); setQuantity(1); setNote('');
  };

  return (
    <div style={{
      background:'#fff',borderRadius:16,border:'1px solid var(--cream-300)',
      overflow:'hidden',boxShadow:'var(--shadow-sm)',
      transition:'box-shadow 0.25s,transform 0.25s',
      opacity:item.isAvailable?1:0.6,
      display:'flex',flexDirection:'column',
    }}
    onMouseEnter={e=>{if(item.isAvailable){(e.currentTarget as HTMLDivElement).style.boxShadow='var(--shadow-md)';(e.currentTarget as HTMLDivElement).style.transform='translateY(-2px)';}}}
    onMouseLeave={e=>{(e.currentTarget as HTMLDivElement).style.boxShadow='var(--shadow-sm)';(e.currentTarget as HTMLDivElement).style.transform='translateY(0)';}}>

      {/* Image */}
      <div style={{position:'relative',height:196,overflow:'hidden',background:'var(--cream-200)'}}>
        <img src={item.imageUrl} alt={item.name}
          style={{width:'100%',height:'100%',objectFit:'cover',transition:'transform 0.5s'}}
          onMouseEnter={e=>(e.currentTarget.style.transform='scale(1.05)')}
          onMouseLeave={e=>(e.currentTarget.style.transform='scale(1)')}
          onError={e=>{(e.target as HTMLImageElement).src='https://images.unsplash.com/photo-1546793665-c74683f339c1?w=400';}} />

        {!item.isAvailable && (
          <div style={{position:'absolute',inset:0,background:'rgba(19,11,4,0.65)',display:'flex',alignItems:'center',justifyContent:'center'}}>
            <span style={{background:'rgba(0,0,0,0.6)',color:'var(--cream-200)',padding:'6px 16px',borderRadius:99,fontFamily:"'DM Mono',monospace",fontSize:12,letterSpacing:'0.05em'}}>SOLD OUT</span>
          </div>
        )}

        {/* Price badge */}
        <div style={{
          position:'absolute',top:12,right:12,
          background:'rgba(19,11,4,0.85)',backdropFilter:'blur(8px)',
          color:'var(--cream-100)',padding:'5px 10px',borderRadius:8,
          fontFamily:"'DM Mono',monospace",fontSize:14,fontWeight:500,
          boxShadow:'0 2px 8px rgba(0,0,0,0.3)',
        }}>${item.price.toFixed(2)}</div>

        {/* Category */}
        <div style={{
          position:'absolute',top:12,left:12,
          background:'rgba(212,169,67,0.9)',backdropFilter:'blur(8px)',
          color:'var(--espresso-950)',padding:'3px 8px',borderRadius:6,
          fontFamily:"'DM Mono',monospace",fontSize:10,fontWeight:600,letterSpacing:'0.05em',textTransform:'uppercase',
        }}>{item.category.replace('_',' ')}</div>
      </div>

      {/* Content */}
      <div style={{padding:'16px 18px',display:'flex',flexDirection:'column',flex:1,gap:10}}>
        <div>
          <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',gap:8,marginBottom:5}}>
            <h3 style={{fontFamily:"'Playfair Display',serif",fontSize:17,fontWeight:600,color:'var(--espresso-900)',lineHeight:1.25}}>{item.name}</h3>
            <div style={{display:'flex',gap:3,flexShrink:0,paddingTop:2}}>
              {item.dietaryPreferences.filter(p=>p!==DietaryPreference.NONE).map(p=>(
                <span key={p} title={DIETARY[p].label} style={{fontSize:14}}>{DIETARY[p].icon}</span>
              ))}
            </div>
          </div>
          <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:13,color:'var(--espresso-400)',lineHeight:1.55,display:'-webkit-box',WebkitLineClamp:2,WebkitBoxOrient:'vertical',overflow:'hidden'}}>{item.description}</p>
        </div>

        <div style={{display:'flex',alignItems:'center',gap:10}}>
          <span style={{display:'flex',alignItems:'center',gap:4,fontFamily:"'DM Sans',sans-serif",fontSize:12,color:'var(--espresso-400)'}}>
            <Clock size={13} color="var(--espresso-300)" />{item.preparationTimeMinutes} min
          </span>
          <span style={{width:3,height:3,borderRadius:'50%',background:'var(--espresso-200)'}} />
          <span style={{fontFamily:"'DM Mono',monospace",fontSize:11,color:item.stockCount>5?'var(--sage-400)':'#ef4444'}}>
            {item.stockCount} left
          </span>
        </div>

        {/* Add to order button */}
        {item.isAvailable && (
          <button onClick={()=>setExpanded(v=>!v)} style={{
            width:'100%',display:'flex',alignItems:'center',justifyContent:'space-between',
            padding:'10px 14px',background:'var(--cream-100)',border:'1.5px solid var(--cream-300)',
            borderRadius:10,cursor:'pointer',transition:'all 0.2s',
            fontFamily:"'DM Sans',sans-serif",fontSize:13,fontWeight:500,color:'var(--espresso-700)',
          }}
          onMouseEnter={e=>{(e.currentTarget as HTMLButtonElement).style.background='var(--cream-200)';(e.currentTarget as HTMLButtonElement).style.borderColor='var(--espresso-200)';}}
          onMouseLeave={e=>{(e.currentTarget as HTMLButtonElement).style.background='var(--cream-100)';(e.currentTarget as HTMLButtonElement).style.borderColor='var(--cream-300)';}}>
            <span>Customize & Add</span>
            <ChevronDown size={15} style={{transition:'transform 0.25s',transform:expanded?'rotate(180deg)':'rotate(0)'}} />
          </button>
        )}

        {/* Expanded Panel */}
        {expanded && (
          <div style={{animation:'slideUp 0.3s cubic-bezier(.16,1,.3,1)',display:'flex',flexDirection:'column',gap:14}}>
            {item.customizations.map(cust=>(
              <div key={cust.id}>
                <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:12,fontWeight:600,color:'var(--espresso-600)',marginBottom:8,letterSpacing:'0.03em',textTransform:'uppercase'}}>{cust.name}</p>
                <div style={{display:'flex',flexWrap:'wrap',gap:6}}>
                  {cust.options.map((opt,i)=>{
                    const isSel = selected[cust.id]?.optionId===opt.id || (!selected[cust.id]&&i===0);
                    return (
                      <button key={opt.id} onClick={()=>setSelected(p=>({...p,[cust.id]:{customizationId:cust.id,optionId:opt.id,priceModifier:opt.priceModifier}}))} style={{
                        padding:'5px 12px',borderRadius:99,border:'1.5px solid',cursor:'pointer',
                        fontFamily:"'DM Sans',sans-serif",fontSize:12,fontWeight:500,transition:'all 0.15s',
                        background:isSel?'var(--espresso-800)':'transparent',
                        color:isSel?'var(--cream-100)':'var(--espresso-600)',
                        borderColor:isSel?'var(--espresso-800)':'var(--cream-300)',
                      }}>{opt.label}</button>
                    );
                  })}
                </div>
              </div>
            ))}

            <textarea value={note} onChange={e=>setNote(e.target.value)} placeholder="Special instructions, allergies…" rows={2} style={{
              width:'100%',padding:'10px 12px',background:'var(--cream-50)',
              border:'1.5px solid var(--cream-300)',borderRadius:10,resize:'none',
              fontFamily:"'DM Sans',sans-serif",fontSize:13,color:'var(--espresso-800)',outline:'none',
              boxSizing:'border-box',
            }} />

            <div style={{display:'flex',alignItems:'center',gap:10}}>
              <div style={{display:'flex',alignItems:'center',gap:2,background:'var(--cream-100)',borderRadius:10,padding:3,border:'1px solid var(--cream-300)'}}>
                <button className="qty-btn" onClick={()=>setQuantity(q=>Math.max(1,q-1))}><Minus size={13}/></button>
                <span style={{width:32,textAlign:'center',fontFamily:"'DM Mono',monospace",fontSize:14,fontWeight:500,color:'var(--espresso-800)'}}>{quantity}</span>
                <button className="qty-btn" onClick={()=>setQuantity(q=>Math.min(10,q+1))}><Plus size={13}/></button>
              </div>
              <button onClick={handleAdd} style={{
                flex:1,display:'flex',alignItems:'center',justifyContent:'center',gap:6,
                padding:'10px 14px',borderRadius:10,border:'none',cursor:'pointer',
                background:'linear-gradient(135deg,var(--espresso-800),var(--espresso-700))',
                color:'var(--cream-100)',fontFamily:"'DM Sans',sans-serif",fontSize:13,fontWeight:600,
                boxShadow:'var(--shadow-sm)',transition:'all 0.2s',
              }}>
                <ShoppingBag size={14}/> Add · ${(totalPrice*quantity).toFixed(2)}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
