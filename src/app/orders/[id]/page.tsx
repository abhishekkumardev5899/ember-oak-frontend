'use client';
import { useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import OrderStatusTracker from '@/components/orders/OrderStatusTracker';
import { ordersApi } from '@/lib/api';
import { useOrderTracking } from '@/lib/socket';
import { Order } from '@/types';

// Next.js 14 — params is a plain object, NOT a Promise
export default function OrderDetailPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const qc = useQueryClient();
  const { data: order, isLoading, error } = useQuery<Order>({
    queryKey: ['order', id],
    queryFn: () => ordersApi.getOrder(id),
  });
  const handleUpdate = useCallback((o: Order) => qc.setQueryData(['order', id], o), [id, qc]);
  useOrderTracking(id, handleUpdate);

  if (isLoading) return (
    <div style={{ minHeight: '100vh', background: 'var(--cream-100)' }}>
      <Header />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300 }}>
        <div style={{ width: 40, height: 40, border: '3px solid var(--cream-300)', borderTopColor: 'var(--espresso-600)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      </div>
    </div>
  );

  if (error || !order) return (
    <div style={{ minHeight: '100vh', background: 'var(--cream-100)' }}>
      <Header />
      <div style={{ textAlign: 'center', padding: '80px 24px', fontFamily: "'Playfair Display',serif", fontSize: 24, color: 'var(--espresso-400)' }}>Order not found</div>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream-100)' }}>
      <Header />
      <div style={{ maxWidth: 680, margin: '0 auto', padding: '32px 24px' }}>
        <Link href="/orders" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--espresso-400)', fontFamily: "'DM Sans',sans-serif", fontSize: 13, textDecoration: 'none', marginBottom: 24 }}>
          <ArrowLeft size={15} />My Orders
        </Link>

        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24, gap: 16 }}>
          <div>
            <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 28, fontWeight: 700, color: 'var(--espresso-900)', marginBottom: 4 }}>
              Order #{order.id.slice(0, 8).toUpperCase()}
            </h1>
            <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: 'var(--espresso-400)' }}>
              Placed {new Date(order.createdAt).toLocaleString()}
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontFamily: "'DM Mono',monospace", fontSize: 11, color: 'var(--sage-400)', flexShrink: 0 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--sage-400)', display: 'inline-block', animation: 'pulseDot 2s ease-in-out infinite' }} />
            Live
          </div>
        </div>

        {/* Tracker */}
        <div style={{ background: '#fff', borderRadius: 16, border: '1.5px solid var(--cream-300)', padding: 24, marginBottom: 16, boxShadow: 'var(--shadow-sm)' }}>
          <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 18, fontWeight: 700, color: 'var(--espresso-900)', marginBottom: 20 }}>Order Status</h2>
          <OrderStatusTracker status={order.status} history={order.statusHistory} />
        </div>

        {/* Items */}
        <div style={{ background: '#fff', borderRadius: 16, border: '1.5px solid var(--cream-300)', padding: 24, marginBottom: 12, boxShadow: 'var(--shadow-sm)' }}>
          <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 18, fontWeight: 700, color: 'var(--espresso-900)', marginBottom: 16 }}>Items Ordered</h2>
          <div>
            {order.items.map((item, i) => (
              <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '10px 0', borderBottom: i < order.items.length - 1 ? '1px solid var(--cream-200)' : 'none' }}>
                <div>
                  <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 14, fontWeight: 500, color: 'var(--espresso-800)' }}>
                    <span style={{ fontFamily: "'DM Mono',monospace", color: 'var(--espresso-500)' }}>{item.quantity}×</span> {item.menuItemName}
                  </p>
                  {item.specialInstructions && <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, color: 'var(--espresso-400)', fontStyle: 'italic', marginTop: 2 }}>"{item.specialInstructions}"</p>}
                </div>
                <span style={{ fontFamily: "'DM Mono',monospace", fontSize: 14, fontWeight: 600, color: 'var(--espresso-700)', flexShrink: 0, marginLeft: 12 }}>${item.subtotal.toFixed(2)}</span>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1.5px solid var(--cream-200)', display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[['Subtotal', `$${order.subtotal.toFixed(2)}`], ['Tax', `$${order.tax.toFixed(2)}`]].map(([l, v]) => (
              <div key={l} style={{ display: 'flex', justifyContent: 'space-between', fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: 'var(--espresso-500)' }}>
                <span>{l}</span><span style={{ fontFamily: "'DM Mono',monospace" }}>{v}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: "'Playfair Display',serif", fontSize: 17, fontWeight: 700, color: 'var(--espresso-900)', paddingTop: 8, borderTop: '1px solid var(--cream-200)' }}>
              <span>Total</span><span style={{ fontFamily: "'DM Mono',monospace" }}>${order.total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Payment status */}
        <div style={{ background: '#fff', borderRadius: 14, border: '1.5px solid var(--cream-300)', padding: '14px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: 'var(--shadow-sm)' }}>
          <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 14, color: 'var(--espresso-500)' }}>Payment</span>
          <span style={{
            display: 'inline-flex', alignItems: 'center', padding: '4px 10px', borderRadius: 99,
            fontFamily: "'DM Mono',monospace", fontSize: 11, fontWeight: 500, letterSpacing: '0.06em', textTransform: 'uppercase',
            background: order.paymentStatus === 'PAID' ? '#f0fdf4' : order.paymentStatus === 'FAILED' ? '#fef2f2' : '#fffbeb',
            color: order.paymentStatus === 'PAID' ? '#15803d' : order.paymentStatus === 'FAILED' ? '#dc2626' : '#b45309',
          }}>{order.paymentStatus}</span>
        </div>
      </div>
    </div>
  );
}
