import { createContext, useContext, useState } from 'react';

const BookingContext = createContext(null);

const INITIAL = {
  event: null,
  services: [],
  additionalFeatures: [],
  specialRequirements: '',
  package: null,
  budget: null,
  customer: {
    fullName: '', mobile: '', email: '', eventDate: '',
    eventLocation: '', venue: '', additionalNotes: '',
    preferredContactTime: '', specialInstructions: '',
  },
  confirmed: false,
};

export function BookingProvider({ children }) {
  const [formData, setFormData] = useState(INITIAL);

  const update = patch => setFormData(prev => ({ ...prev, ...patch }));
  const updateCustomer = patch => setFormData(prev => ({ ...prev, customer: { ...prev.customer, ...patch } }));
  const reset = () => setFormData(INITIAL);

  return (
    <BookingContext.Provider value={{ formData, update, updateCustomer, reset }}>
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  return useContext(BookingContext);
}
