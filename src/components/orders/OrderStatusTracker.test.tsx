import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import OrderStatusTracker from '../components/orders/OrderStatusTracker';
import { OrderStatus } from '../types';

const mockHistory = [
  { status: OrderStatus.RECEIVED, timestamp: new Date().toISOString() },
];

describe('OrderStatusTracker', () => {
  it('renders all status steps', () => {
    render(<OrderStatusTracker status={OrderStatus.RECEIVED} history={mockHistory} />);
    expect(screen.getByText('Order Received')).toBeInTheDocument();
    expect(screen.getByText('Preparing')).toBeInTheDocument();
    expect(screen.getByText('Ready')).toBeInTheDocument();
    expect(screen.getByText('Completed')).toBeInTheDocument();
  });

  it('shows received status message', () => {
    render(<OrderStatusTracker status={OrderStatus.RECEIVED} history={mockHistory} />);
    expect(screen.getByText(/received and is being queued/i)).toBeInTheDocument();
  });

  it('shows preparing status message', () => {
    render(
      <OrderStatusTracker
        status={OrderStatus.PREPARING}
        history={[...mockHistory, { status: OrderStatus.PREPARING, timestamp: new Date().toISOString() }]}
      />,
    );
    expect(screen.getByText(/chefs are preparing/i)).toBeInTheDocument();
  });

  it('shows ready status message', () => {
    render(
      <OrderStatusTracker
        status={OrderStatus.READY}
        history={[
          ...mockHistory,
          { status: OrderStatus.PREPARING, timestamp: new Date().toISOString() },
          { status: OrderStatus.READY, timestamp: new Date().toISOString() },
        ]}
      />,
    );
    expect(screen.getByText(/ready/i)).toBeInTheDocument();
  });

  it('shows completed status message', () => {
    render(
      <OrderStatusTracker
        status={OrderStatus.COMPLETED}
        history={[
          ...mockHistory,
          { status: OrderStatus.PREPARING, timestamp: new Date().toISOString() },
          { status: OrderStatus.READY, timestamp: new Date().toISOString() },
          { status: OrderStatus.COMPLETED, timestamp: new Date().toISOString() },
        ]}
      />,
    );
    expect(screen.getByText(/enjoy your meal/i)).toBeInTheDocument();
  });
});
