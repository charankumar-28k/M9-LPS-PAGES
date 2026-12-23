// Shared demo seed values. Replace with API responses later.
export const NAMES = ['Aarav Sharma', 'Priya Nair', 'Rohan Mehta', 'Ananya Iyer', 'Karthik Raj', 'Divya Menon', 'Vikram Singh', 'Sneha Patel', 'Arjun Reddy', 'Meera Krishnan', 'Rahul Verma', 'Lakshmi Devi'];
export const BUSINESSES = ['Golden Frames Studio', 'Bloom Events', 'Royal Catering Co', 'Lens & Light', 'Silk Route Decor', 'Urban Weddings', 'Aura Makeup Lab', 'Festive Hall'];
export const CITIES = ['Chennai', 'Trichy', 'Madurai', 'Coimbatore', 'Bengaluru', 'Kochi'];
export const pick = (arr, i, o = 0) => arr[(i * 3 + o) % arr.length];
export const dateOf = (i) => `${String(1 + ((i * 5) % 28)).padStart(2, '0')} Nov 2026`;
export const amountOf = (i) => '₹' + (4000 + ((i * 7919) % 60000)).toLocaleString('en-IN');
