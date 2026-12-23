import OrdersTab from '../Users/OrdersTab.jsx';

export default function OrdersPage() {
  return (
    <div>
      <div className="mb-5">
        <h1 className="text-2xl font-semibold">Orders</h1>
        <p className="mt-1 text-muted">All user service orders — view customer details and assign to a Relationship Manager.</p>
      </div>
      <OrdersTab />
    </div>
  );
}
