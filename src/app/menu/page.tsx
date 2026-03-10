'use client';
import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import Header from '@/components/layout/Header';
import MenuItemCard from '@/components/menu/MenuItemCard';
import { menuApi } from '@/lib/api';
import { MenuCategory, DietaryPreference, MenuItem } from '@/types';

const CATEGORIES: [MenuCategory,string][] = [
  [MenuCategory.APPETIZERS,'🥗 Appetizers'],
  [MenuCategory.MAIN_COURSE,'🍽️ Main Course'],
  [MenuCategory.DESSERTS,'🍮 Desserts'],
  [MenuCategory.BEVERAGES,'🥂 Beverages'],
  [MenuCategory.SIDES,'🍟 Sides'],
];

const DIETARY: [DietaryPreference,string][] = [
  [DietaryPreference.VEGETARIAN,'🌿 Vegetarian'],
  [DietaryPreference.VEGAN,'🌱 Vegan'],
  [DietaryPreference.GLUTEN_FREE,'🌾 Gluten-Free'],
];

export default function MenuPage() {
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState<MenuCategory|''>('');
  const [diets, setDiets] = useState<DietaryPreference[]>([]);
  const [maxPrice, setMaxPrice] = useState(100);
  const [showFilters, setShowFilters] = useState(false);

  const {data:items=[],isLoading,error} = useQuery<MenuItem[]>({
    queryKey:['menu'],queryFn:()=>menuApi.getItems(),refetchInterval:60_000,
  });

  const filtered = useMemo(()=>items.filter(i=>{
    if(search && !i.name.toLowerCase().includes(search.toLowerCase()) && !i.description.toLowerCase().includes(search.toLowerCase())) return false;
    if(cat && i.category!==cat) return false;
    if(i.price>maxPrice) return false;
    if(diets.length && !diets.every(d=>i.dietaryPreferences.includes(d))) return false;
    return true;
  }),[items,search,cat,maxPrice,diets]);

  const grouped = useMemo(()=>{
    const g: Record<string,MenuItem[]> = {};
    filtered.forEach(i=>{
      const label = CATEGORIES.find(([k])=>k===i.category)?.[1] || i.category;
      if(!g[label]) g[label]=[];
      g[label].push(i);
    });
    return g;
  },[filtered]);

  const hasFilters = search||cat||diets.length>0||maxPrice<100;

  return (
    <div style={{minHeight:'100vh',background:'var(--cream-100)'}}>
      <Header />

      {/* Page header */}
      <div className="page-header">
        <div style={{maxWidth:1280,margin:'0 auto',padding:'0 24px',position:'relative',zIndex:1}}>
          <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:8}}>
            <div style={{height:1,width:32,background:'var(--gold-400)',opacity:0.7}} />
            <span style={{fontFamily:"'DM Mono',monospace",fontSize:10,color:'var(--gold-400)',letterSpacing:'0.15em',textTransform:'uppercase'}}>Our Offerings</span>
          </div>
          <h1 style={{fontFamily:"'Playfair Display',serif",fontSize:'clamp(32px,5vw,52px)',fontWeight:800,color:'var(--cream-50)',marginBottom:8}}>The Menu</h1>
          <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:14,color:'rgba(253,249,237,0.5)'}}>{items.length} dishes crafted with seasonal ingredients</p>
        </div>
      </div>

      <div style={{maxWidth:1280,margin:'0 auto',padding:'32px 24px'}}>

        {/* Search + filter bar */}
        <div style={{display:'flex',gap:10,marginBottom:16,flexWrap:'wrap'}}>
          <div style={{flex:1,minWidth:200,position:'relative'}}>
            <Search size={16} color="var(--espresso-300)" style={{position:'absolute',left:14,top:'50%',transform:'translateY(-50%)',pointerEvents:'none'}} />
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search dishes…"
              style={{width:'100%',padding:'11px 14px 11px 40px',background:'#fff',border:'1.5px solid var(--cream-300)',borderRadius:10,fontFamily:"'DM Sans',sans-serif",fontSize:14,color:'var(--espresso-900)',outline:'none',boxSizing:'border-box',boxShadow:'var(--shadow-sm)'}} />
          </div>

          <button onClick={()=>setShowFilters(v=>!v)} style={{
            display:'flex',alignItems:'center',gap:7,padding:'11px 16px',borderRadius:10,
            border:'1.5px solid',cursor:'pointer',fontFamily:"'DM Sans',sans-serif",fontSize:13,fontWeight:500,
            transition:'all 0.2s',
            background:showFilters||hasFilters?'var(--espresso-800)':'#fff',
            color:showFilters||hasFilters?'var(--cream-100)':'var(--espresso-700)',
            borderColor:showFilters||hasFilters?'var(--espresso-800)':'var(--cream-300)',
            boxShadow:'var(--shadow-sm)',
          }}>
            <SlidersHorizontal size={15}/>Filters
            {hasFilters && <span style={{background:'var(--gold-400)',color:'var(--espresso-950)',width:16,height:16,borderRadius:'50%',display:'inline-flex',alignItems:'center',justifyContent:'center',fontSize:10,fontWeight:700}}>!</span>}
          </button>

          {hasFilters && (
            <button onClick={()=>{setSearch('');setCat('');setDiets([]);setMaxPrice(100);}} style={{display:'flex',alignItems:'center',gap:4,padding:'11px 14px',borderRadius:10,border:'1.5px solid var(--cream-300)',background:'#fff',cursor:'pointer',fontFamily:"'DM Sans',sans-serif",fontSize:13,color:'var(--espresso-500)',boxShadow:'var(--shadow-sm)'}}>
              <X size={14}/>Clear
            </button>
          )}
        </div>

        {/* Filter panel */}
        {showFilters && (
          <div style={{background:'#fff',borderRadius:16,border:'1.5px solid var(--cream-300)',padding:'20px 24px',marginBottom:24,boxShadow:'var(--shadow-md)',animation:'slideUp 0.3s cubic-bezier(.16,1,.3,1)'}}>
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))',gap:24}}>
              {/* Category */}
              <div>
                <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:12,fontWeight:600,color:'var(--espresso-500)',marginBottom:10,textTransform:'uppercase',letterSpacing:'0.05em'}}>Category</p>
                <div style={{display:'flex',flexWrap:'wrap',gap:6}}>
                  {[['','All dishes'],...CATEGORIES].map(([key,label])=>(
                    <button key={key as string} onClick={()=>setCat(key as any)} style={{
                      padding:'5px 12px',borderRadius:99,border:'1.5px solid',cursor:'pointer',
                      fontFamily:"'DM Sans',sans-serif",fontSize:12,fontWeight:500,transition:'all 0.15s',
                      background:cat===key?'var(--espresso-800)':'transparent',
                      color:cat===key?'var(--cream-100)':'var(--espresso-600)',
                      borderColor:cat===key?'var(--espresso-800)':'var(--cream-300)',
                    }}>{label as string}</button>
                  ))}
                </div>
              </div>
              {/* Dietary */}
              <div>
                <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:12,fontWeight:600,color:'var(--espresso-500)',marginBottom:10,textTransform:'uppercase',letterSpacing:'0.05em'}}>Dietary</p>
                <div style={{display:'flex',flexWrap:'wrap',gap:6}}>
                  {DIETARY.map(([key,label])=>{
                    const on = diets.includes(key);
                    return <button key={key} onClick={()=>setDiets(p=>on?p.filter(d=>d!==key):[...p,key])} style={{
                      padding:'5px 12px',borderRadius:99,border:'1.5px solid',cursor:'pointer',
                      fontFamily:"'DM Sans',sans-serif",fontSize:12,fontWeight:500,transition:'all 0.15s',
                      background:on?'var(--sage-200)':'transparent',
                      color:on?'var(--sage-500)':'var(--espresso-600)',
                      borderColor:on?'var(--sage-300)':'var(--cream-300)',
                    }}>{label}</button>;
                  })}
                </div>
              </div>
              {/* Price */}
              <div>
                <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:12,fontWeight:600,color:'var(--espresso-500)',marginBottom:10,textTransform:'uppercase',letterSpacing:'0.05em'}}>Max Price: ${maxPrice}</p>
                <input type="range" min={5} max={100} step={5} value={maxPrice} onChange={e=>setMaxPrice(Number(e.target.value))}
                  style={{width:'100%',accentColor:'var(--espresso-700)'}} />
                <div style={{display:'flex',justifyContent:'space-between',fontFamily:"'DM Mono',monospace",fontSize:11,color:'var(--espresso-400)',marginTop:4}}>
                  <span>$5</span><span>$100</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Results */}
        {isLoading ? (
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))',gap:20}}>
            {[...Array(6)].map((_,i)=>(
              <div key={i} className="skeleton" style={{height:320,borderRadius:16}} />
            ))}
          </div>
        ) : error ? (
          <div style={{textAlign:'center',padding:'80px 0',color:'var(--espresso-400)',fontFamily:"'DM Sans',sans-serif"}}>
            <p style={{fontSize:18,marginBottom:8}}>⚠️ Failed to load menu</p>
            <p style={{fontSize:13,opacity:0.7}}>Is the backend running on port 4000?</p>
          </div>
        ) : filtered.length===0 ? (
          <div style={{textAlign:'center',padding:'80px 0'}}>
            <p style={{fontFamily:"'Playfair Display',serif",fontSize:28,color:'var(--espresso-300)',marginBottom:8}}>No dishes found</p>
            <p style={{fontFamily:"'DM Sans',sans-serif",fontSize:14,color:'var(--espresso-400)'}}>Try adjusting your filters</p>
          </div>
        ) : (
          <div style={{display:'flex',flexDirection:'column',gap:48}} className="stagger">
            {Object.entries(grouped).map(([category,catItems])=>(
              <div key={category} className="animate-fade-in">
                <div style={{display:'flex',alignItems:'center',gap:16,marginBottom:20}}>
                  <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:'clamp(20px,3vw,26px)',fontWeight:700,color:'var(--espresso-900)',whiteSpace:'nowrap'}}>{category}</h2>
                  <div style={{flex:1,height:1,background:'var(--cream-300)'}} />
                  <span style={{fontFamily:"'DM Mono',monospace",fontSize:11,color:'var(--espresso-400)',whiteSpace:'nowrap'}}>{catItems.length} items</span>
                </div>
                <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(290px,1fr))',gap:20}}>
                  {catItems.map(i=><MenuItemCard key={i.id} item={i}/>)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
