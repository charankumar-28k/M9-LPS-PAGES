import { createContext, useContext, useState } from 'react';
import { customerProfileRepository } from '../../../customer/src/shared/customerProfileStore';

const BookingContext = createContext(null);

function buildInitialState() {
  const profile = customerProfileRepository.load();
  return {
    event: null,
    services: [],
    additionalFeatures: [],
    specialRequirements: '',
    package: null,
    budget: null,
    customer: {
      fullName: profile.fullName || '',
      mobile: profile.phone || '',
      email: profile.email || '',
      eventDate: '',
      eventLocation: '',
      venue: '',
      additionalNotes: '',
      preferredContactTime: '',
      specialInstructions: '',
    },
    confirmed: false,
  };
}

export function BookingProvider({ children }) {
  const [formData, setFormData] = useState(buildInitialState);

  const update = patch => setFormData(prev => ({ ...prev, ...patch }));
  const updateCustomer = patch => {
    setFormData(prev => ({ ...prev, customer: { ...prev.customer, ...patch } }));
    const profilePatch = {};
    if (patch.fullName !== undefined) profilePatch.fullName = patch.fullName;
    if (patch.mobile !== undefined) profilePatch.phone = patch.mobile;
    if (patch.email !== undefined) profilePatch.email = patch.email;
    if (Object.keys(profilePatch).length > 0) {
      customerProfileRepository.save(profilePatch);
    }
  };
  const reset = () => setFormData(buildInitialState());

  return (
    <BookingContext.Provider value={{ formData, update, updateCustomer, reset }}>
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  return useContext(BookingContext);
}
