import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icon from '../components/Icon';
import { useSharedCustomerProfile } from '../../../src/shared/customerProfileStore';

export default function PaymentPage() {
  const navigate = useNavigate();
  const { profile } = useSharedCustomerProfile();

  return (
    <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-10"><nav aria-label="Checkout Progress" className="mb-8 bg-surface-container-low border border-[#E8DAC7] rounded-xl px-4 sm:px-6 py-4 sm:py-5 overflow-x-auto"><ol className="flex items-center justify-between min-w-[540px] max-w-4xl mx-auto"><li className="flex items-center gap-2.5 shrink-0"><Link className="flex items-center gap-2.5 group" to="/cart"><span className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0"><Icon name="check" className="text-[18px]" /></span><span className="font-label-lg text-label-lg text-[#1E1712] group-hover:text-primary transition-colors">Cart</span></Link></li><li aria-hidden="true" className="flex-1 h-px mx-3 bg-primary-container"></li><li className="flex items-center gap-2.5 shrink-0"><Link className="flex items-center gap-2.5 group" to="/checkout"><span className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0"><Icon name="check" className="text-[18px]" /></span><span className="font-label-lg text-label-lg text-[#1E1712] group-hover:text-primary transition-colors">Address</span></Link></li><li aria-hidden="true" className="flex-1 h-px mx-3 bg-primary-container"></li><li className="flex items-center gap-2.5 shrink-0"><Link className="flex items-center gap-2.5 group" to="/order-review"><span className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0"><Icon name="check" className="text-[18px]" /></span><span className="font-label-lg text-label-lg text-[#1E1712] group-hover:text-primary transition-colors">Review</span></Link></li><li aria-hidden="true" className="flex-1 h-px mx-3 bg-primary-container"></li><li aria-current="step" className="flex items-center gap-2.5 shrink-0"><div className="flex items-center gap-2.5"><span className="w-8 h-8 rounded-full flex items-center justify-center font-label-sm text-label-sm shrink-0 bg-primary-container text-on-primary ring-4 ring-primary-fixed">4</span><span className="font-label-lg text-label-lg text-primary font-semibold">Payment</span></div></li><li aria-hidden="true" className="flex-1 h-px mx-3 bg-[#E8DAC7]"></li><li className="flex items-center gap-2.5 shrink-0"><div className="flex items-center gap-2.5"><span className="w-8 h-8 rounded-full flex items-center justify-center font-label-sm text-label-sm shrink-0 bg-white border border-[#E8DAC7] text-[#6B4B2E]">5</span><span className="font-label-lg text-label-lg text-[#6B4B2E]">Confirmation</span></div></li></ol></nav><div className="mb-6"><h1 className="font-headline-lg text-headline-lg text-on-surface">Complete Your Payment</h1><p className="font-body-lg text-body-lg text-on-surface-variant mt-1">Choose your preferred payment method to preview the simulated payment flow.</p></div><div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"><div className="lg:col-span-8 space-y-6"><section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6"><div className="flex items-center justify-between mb-4 flex-wrap gap-2"><h2 className="font-headline-sm text-headline-sm text-on-surface">Select Payment Method</h2><span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-low text-on-surface-variant font-label-sm text-label-sm"><Icon name="lock" className="text-sm text-primary" />Simulated Payment UI</span></div><div className="space-y-3"><label className="flex items-center justify-between p-4 rounded-lg cursor-pointer transition-all duration-200 border-2 border-primary-container bg-primary-fixed/20"><div className="flex items-center gap-4"><input className="w-4 h-4 text-primary-container border-outline-variant focus:ring-primary-container" type="radio" name="payment_method" defaultChecked/><div className="w-10 h-10 rounded-lg bg-surface-container-low border border-outline-variant flex items-center justify-center text-primary"><Icon name="qr_code_2" /></div><div><p className="font-title-md text-title-md text-on-surface">UPI</p><p className="font-body-sm text-body-sm text-on-surface-variant">Google Pay, PhonePe, Paytm, BHIM &amp; all UPI apps</p></div></div><span className="px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary font-label-sm text-label-sm">Instant</span></label><label className="flex items-center justify-between p-4 rounded-lg cursor-pointer transition-all duration-200 border border-outline-variant bg-surface-container-lowest hover:border-primary-container/60"><div className="flex items-center gap-4"><input className="w-4 h-4 text-primary-container border-outline-variant focus:ring-primary-container" type="radio" name="payment_method"/><div className="w-10 h-10 rounded-lg bg-surface-container-low border border-outline-variant flex items-center justify-center text-primary"><Icon name="credit_card" /></div><div><p className="font-title-md text-title-md text-on-surface">Credit Card</p><p className="font-body-sm text-body-sm text-on-surface-variant">Visa, Mastercard, RuPay &amp; American Express</p></div></div></label><label className="flex items-center justify-between p-4 rounded-lg cursor-pointer transition-all duration-200 border border-outline-variant bg-surface-container-lowest hover:border-primary-container/60"><div className="flex items-center gap-4"><input className="w-4 h-4 text-primary-container border-outline-variant focus:ring-primary-container" type="radio" name="payment_method"/><div className="w-10 h-10 rounded-lg bg-surface-container-low border border-outline-variant flex items-center justify-center text-primary"><Icon name="payment" /></div><div><p className="font-title-md text-title-md text-on-surface">Debit Card</p><p className="font-body-sm text-body-sm text-on-surface-variant">All major domestic &amp; international bank cards</p></div></div></label><label className="flex items-center justify-between p-4 rounded-lg cursor-pointer transition-all duration-200 border border-outline-variant bg-surface-container-lowest hover:border-primary-container/60"><div className="flex items-center gap-4"><input className="w-4 h-4 text-primary-container border-outline-variant focus:ring-primary-container" type="radio" name="payment_method"/><div className="w-10 h-10 rounded-lg bg-surface-container-low border border-outline-variant flex items-center justify-center text-primary"><Icon name="account_balance" /></div><div><p className="font-title-md text-title-md text-on-surface">Net Banking</p><p className="font-body-sm text-body-sm text-on-surface-variant">HDFC, ICICI, SBI, Axis, Kotak &amp; 50+ banks</p></div></div></label><label className="flex items-center justify-between p-4 rounded-lg cursor-pointer transition-all duration-200 border border-outline-variant bg-surface-container-lowest hover:border-primary-container/60"><div className="flex items-center gap-4"><input className="w-4 h-4 text-primary-container border-outline-variant focus:ring-primary-container" type="radio" name="payment_method"/><div className="w-10 h-10 rounded-lg bg-surface-container-low border border-outline-variant flex items-center justify-center text-primary"><Icon name="wallet" /></div><div><p className="font-title-md text-title-md text-on-surface">Wallets</p><p className="font-body-sm text-body-sm text-on-surface-variant">Amazon Pay, Paytm Wallet, Mobikwik &amp; Freecharge</p></div></div></label></div><div className="mt-4 p-3.5 rounded-lg bg-surface-container-low border border-outline-variant flex items-start gap-3"><Icon name="info" className="text-primary text-lg mt-0.5" /><p className="font-body-sm text-body-sm text-on-surface-variant">Frontend demonstration only: no real payment gateway is connected and no card or bank details are collected or charged.</p></div></section><section className="bg-surface-container-low border border-[#B88846]/60 rounded-xl p-6"><div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4"><div><span className="font-label-sm text-label-sm uppercase text-primary">Frontend Simulation Controls</span><h2 className="font-headline-sm text-headline-sm text-on-surface">Select Simulated Payment Outcome</h2></div></div><div className="grid grid-cols-1 sm:grid-cols-3 gap-3"><button type="button" className="p-3.5 rounded-lg border text-left flex items-center gap-2.5 transition-colors border-2 border-[#B88846] bg-white text-[#1E1712] font-semibold"><Icon name="check_circle" className="text-[#B88846] text-[20px]" /><span className="font-label-lg text-sm">Simulate Success</span></button><button type="button" className="p-3.5 rounded-lg border text-left flex items-center gap-2.5 transition-colors border-[#E8DAC7] bg-white/70 text-[#6B4B2E] hover:border-[#B88846]"><Icon name="hourglass_top" className="text-[#B88846] text-[20px]" /><span className="font-label-lg text-sm">Simulate Pending</span></button><button type="button" className="p-3.5 rounded-lg border text-left flex items-center gap-2.5 transition-colors border-[#E8DAC7] bg-white/70 text-[#6B4B2E] hover:border-[#B88846]"><Icon name="error" className="text-[#B88846] text-[20px]" /><span className="font-label-lg text-sm">Simulate Failure</span></button></div></section><section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6"><div className="grid grid-cols-1 md:grid-cols-3 gap-6"><div className="flex items-start gap-3"><div className="w-10 h-10 rounded-full bg-surface-container-low border border-outline-variant flex items-center justify-center text-primary shrink-0"><Icon name="lock" /></div><div><h3 className="font-title-md text-title-md text-on-surface">Simulated Payment UI</h3><p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">No real card charges occur</p></div></div><div className="flex items-start gap-3"><div className="w-10 h-10 rounded-full bg-surface-container-low border border-outline-variant flex items-center justify-center text-primary shrink-0"><Icon name="shield" /></div><div><h3 className="font-title-md text-title-md text-on-surface">Protected Session</h3><p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">Local state demonstration</p></div></div><div className="flex items-start gap-3"><div className="w-10 h-10 rounded-full bg-surface-container-low border border-outline-variant flex items-center justify-center text-primary shrink-0"><Icon name="verified_user" /></div><div><h3 className="font-title-md text-title-md text-on-surface">Instant Result Preview</h3><p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">Test all 3 payment states</p></div></div></div></section><section className="bg-surface-container-lowest border rounded-xl p-8 text-center transition-all border-outline-variant"><div className="max-w-md mx-auto flex flex-col items-center"><div className="relative w-16 h-16 mb-4 flex items-center justify-center"><div className="absolute inset-0 rounded-full border-4 border-primary-fixed"></div><div className="absolute inset-0 rounded-full border-4 border-transparent border-t-primary-container "></div><Icon name="lock" className="text-primary-container text-2xl" /></div><h2 className="font-headline-sm text-headline-sm text-on-surface">Payment Processing State Preview</h2><p className="font-body-md text-body-md text-on-surface-variant mt-2">Click &quot;Complete Simulated Payment&quot; to watch the processing state transition to your chosen result screen.</p></div></section></div><aside className="lg:col-span-4 lg:sticky lg:top-24"><div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 space-y-5"><h2 className="font-headline-sm text-headline-sm text-on-surface">Order &amp; Delivery Summary</h2><div className="p-4 rounded-lg bg-surface-container-low border border-outline-variant"><div className="flex items-center justify-between mb-1.5"><span className="font-label-sm text-label-sm text-on-surface-variant uppercase">Delivering To</span><Link className="font-label-sm text-label-sm text-primary hover:underline" to="/checkout">Change</Link></div><p className="font-title-md text-title-md text-on-surface">{profile.fullName}</p><p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">Flat 402, Rosewood Residency, 12th Main Road, Indiranagar, Bengaluru, Karnataka 560038</p></div><div className="space-y-3 pt-2 border-t border-outline-variant"><div className="flex items-center justify-between"><span className="font-body-md text-body-md text-on-surface-variant">Items in Order</span><span className="font-label-lg text-label-lg text-on-surface">2 Keepsake(s)</span></div><div className="flex items-center justify-between"><span className="font-body-md text-body-md text-on-surface-variant">Delivery Method</span><span className="font-label-lg text-label-lg text-primary">Standard (Free)</span></div></div><div className="pt-4 border-t border-outline-variant flex items-center justify-between"><span className="font-title-md text-title-md text-on-surface">Final Payable Amount</span><span className="font-headline-md text-headline-md text-on-surface">₹2,668</span></div><button className="w-full py-3.5 px-6 rounded-lg bg-primary-container text-on-primary font-label-lg text-label-lg hover:bg-primary transition-colors duration-200 flex items-center justify-center gap-2 disabled:opacity-60" type="button" onClick={() => {
  try {
    const existing = JSON.parse(localStorage.getItem('m9_synced_orders') || '[]');
    const orderId = `ORD-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder = {
      id: orderId,
      title: 'Luxury Wedding Album & Keepsakes',
      date: 'Ordered Today',
      specs: '12×12 in · Oatmeal Belgian Linen · Gold Foil Monogram',
      status: 'Order placed',
      badgeClass: 'bg-accent-tint text-on-accent-tint',
      amount: '₹2,668',
      estimatedDelivery: 'In 7–10 business days',
      courier: 'BlueDart Express (Scheduled)',
      trackingId: 'Pending Dispatch',
      currentStageIndex: 1,
      img: './images/thumb-album.jpg',
      syncedFrom: 'products',
    };
    localStorage.setItem('m9_synced_orders', JSON.stringify([newOrder, ...existing]));
    const adminBooking = {
      id: `ord-${orderId}`,
      orderId,
      customerName: profile.fullName,
      email: profile.email,
      phone: profile.phone,
      city: profile.city || 'Bengaluru',
      eventType: newOrder.title,
      eventDate: newOrder.date,
      budget: newOrder.amount,
      guests: 1,
      venue: 'Indiranagar, Bengaluru',
      notes: newOrder.specs,
      status: 'New',
      assignedRm: null,
      payment: {
        totalAmount: newOrder.amount,
        advancePaid: newOrder.amount,
        balanceDue: '₹0',
        balanceReceivedAmount: '₹0',
        balanceReceived: true,
        method: 'UPI',
        transactionId: `TXN-${orderId}`,
        paymentStatus: 'Paid',
      },
      enquiryDetails: {
        source: 'Media to Products Store',
        enquiryDate: newOrder.date,
        packageType: 'Photo Keepsake Order',
        selectedServices: [newOrder.specs],
        specialRequests: 'Standard Free Delivery',
      },
      syncedFrom: 'products',
    };
    const endpoints = ['/api/admin/bookings'];
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      endpoints.push('http://localhost:4101/api/admin/bookings');
    }
    for (const ep of endpoints) {
      fetch(ep, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ booking: adminBooking }),
      }).catch(() => {});
    }
  } catch {
    // Ignore storage errors
  }
  navigate('/order-confirmation');
}}><Icon name="lock" className="text-lg" /><span>Complete Simulated Payment (Successful)</span></button><p className="font-body-sm text-body-sm text-on-surface-variant text-center">Selected method: <span className="font-semibold text-on-surface">UPI</span></p></div></aside></div></main>
  );
}
