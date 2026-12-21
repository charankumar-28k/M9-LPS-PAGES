export const inr = (n) => '₹' + Math.round(n || 0).toLocaleString('en-IN');
export const num = (n) => Math.round(n || 0).toLocaleString('en-IN');
export const compactInr = (v) => (v >= 100000 ? `₹${(v / 100000).toFixed(1)}L` : `₹${Math.round(v / 1000)}k`);
