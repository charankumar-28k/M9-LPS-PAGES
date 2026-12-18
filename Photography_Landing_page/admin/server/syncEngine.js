export function createEmptySyncState() {
  return {
    revision: 1,
    updatedAt: new Date().toISOString(),
    updatedBy: 'system',
    admin: {},
    rm: {},
  };
}

function normalizeText(value) {
  return String(value || '').trim().toLowerCase();
}

function getTodayIso() {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Maps Admin portal mutations (assigned orders, RM roster, catalog updates) into RM CRM state.
 */
export function bridgeAdminToRm(state) {
  const admin = state.admin || {};
  const rm = { ...(state.rm || {}) };
  if (Array.isArray(admin.m9_services_tab)) rm.memories9_pm_services_v1 = admin.m9_services_tab;
  if (Array.isArray(admin.m9_products_tab)) rm.memories9_pm_products_v1 = admin.m9_products_tab;
  const orders = Array.isArray(admin.m9_user_orders) ? admin.m9_user_orders : null;
  if (!orders) return { ...state, rm };

  const currentEnquiries = Array.isArray(rm.memories9_enquiries_v1) ? [...rm.memories9_enquiries_v1] : [];
  const currentCustomers = Array.isArray(rm.memories9_customers_v1) ? [...rm.memories9_customers_v1] : [];
  const currentBookings = Array.isArray(rm.memories9_bookings_v1) ? [...rm.memories9_bookings_v1] : [];
  const currentNotifications = Array.isArray(rm.memories9_notifications_v1)
    ? [...rm.memories9_notifications_v1]
    : [];
  const currentPmOrders = Array.isArray(rm.memories9_pm_orders_v1) ? [...rm.memories9_pm_orders_v1] : [];
  const currentPmNotifications = Array.isArray(rm.memories9_pm_notifications_v1)
    ? [...rm.memories9_pm_notifications_v1]
    : [];

  for (const order of orders) {
    const isProductOrder =
      order?.syncedFrom === 'products' ||
      order?.enquiryDetails?.source === 'Media to Products Store' ||
      Boolean(order?.assignedPm?.name);

    if (isProductOrder) {
      const orderRef = order.orderId || order.id;
      const pmIdx = currentPmOrders.findIndex(
        (p) => p.id === orderRef || p.orderId === orderRef
      );
      const stageIdx =
        typeof order.currentStageIndex === 'number'
          ? order.currentStageIndex
          : order.status === 'Completed'
            ? 9
            : order.status === 'In Progress'
              ? 4
              : 1;
      const stageStatus =
        order.stageLabel ||
        (order.status === 'Completed'
          ? 'Delivered'
          : order.status === 'In Progress'
            ? 'Production'
            : 'Payment confirmed');

      if (pmIdx >= 0) {
        currentPmOrders[pmIdx] = {
          ...currentPmOrders[pmIdx],
          customerName: order.customerName || currentPmOrders[pmIdx].customerName,
          email: order.email || currentPmOrders[pmIdx].email,
          phone: order.phone || currentPmOrders[pmIdx].phone,
          city: order.city || currentPmOrders[pmIdx].city,
          address: order.venue || currentPmOrders[pmIdx].address,
          title: order.eventType || currentPmOrders[pmIdx].title,
          specs: order.notes || currentPmOrders[pmIdx].specs,
          amount: order.budget || order.payment?.totalAmount || currentPmOrders[pmIdx].amount,
          assignedPm: order.assignedPm?.name || currentPmOrders[pmIdx].assignedPm || 'Arjun Menon',
          customization: order.customization || currentPmOrders[pmIdx].customization || null,
          uploadedPhotos: Array.isArray(order.uploadedPhotos) && order.uploadedPhotos.length > 0
            ? order.uploadedPhotos
            : currentPmOrders[pmIdx].uploadedPhotos || [],
          orderZip: order.orderZip || currentPmOrders[pmIdx].orderZip || null,
        };
      } else {
        currentPmOrders.unshift({
          id: orderRef,
          orderId: orderRef,
          customerName: order.customerName || 'Customer',
          email: order.email || 'client@memories9.com',
          phone: order.phone || '+91 98000 00000',
          city: order.city || 'Bengaluru',
          address: order.venue || order.city || 'Address TBD',
          title: order.eventType || 'Handcrafted Photo Keepsake',
          category: order.enquiryDetails?.packageType || 'Photo Keepsake Order',
          specs: order.notes || 'Standard Studio Finish',
          amount: order.budget || order.payment?.totalAmount || '₹2,668',
          orderDate: order.eventDate || getTodayIso(),
          estimatedDelivery: '7–10 business days',
          courier: order.courier || 'BlueDart Express (Scheduled)',
          trackingId: order.trackingId || 'Pending Dispatch',
          currentStageIndex: stageIdx,
          status: stageStatus,
          assignedPm: order.assignedPm?.name || 'Arjun Menon',
          source: order.enquiryDetails?.source || 'Media to Products Store',
          customization: order.customization || null,
          uploadedPhotos: Array.isArray(order.uploadedPhotos) ? order.uploadedPhotos : [],
          orderZip: order.orderZip || null,
          qcChecklist: [
            { id: 'qc-1', label: 'Customer photos & resolution verified', done: true },
            { id: 'qc-2', label: 'Personalisation & layout proof approved', done: stageIdx >= 4 },
            { id: 'qc-3', label: 'Printing / framing colour calibration passed', done: stageIdx >= 5 },
            { id: 'qc-4', label: 'Protective archival packaging sealed', done: stageIdx >= 6 },
          ],
        });
        currentPmNotifications.unshift({
          id: `NOTIF-PM-${orderRef}`,
          title: `New Product Order (${orderRef})`,
          message: `${order.customerName || 'Customer'} placed ${order.eventType || 'Photo Keepsake'} (${order.budget || 'Paid'}).`,
          time: 'Just now',
          read: false,
          route: '/pm-orders',
        });
      }
    }

    if (!order?.assignedRm?.name) continue;

    const orderRef = order.orderId || order.id;
    const matchedIdx = currentEnquiries.findIndex(
      (e) =>
        e.id === orderRef ||
        e.sourceOrderId === orderRef ||
        (order.linkedEnquiryId && e.id === order.linkedEnquiryId)
    );

    const mappedStatus =
      order.status === 'Completed'
        ? 'Confirmed'
        : order.status === 'In Progress'
          ? 'Negotiation'
          : matchedIdx >= 0
            ? currentEnquiries[matchedIdx].status
            : 'New';

    const mappedEventFields = {
      assignedTo: order.assignedRm.name,
      assignedRmRegion: order.assignedRm.region || '',
      assignedAt: order.assignedRm.assignedAt || 'Just assigned',
      adminNote: order.assignedRm.note || '',
      city: order.city || '',
      phone: order.phone || '+91 98000 00000',
      email: order.email || 'client@memories9.com',
      category: order.eventType || 'Event Photography',
      eventDate: order.eventDate || 'TBD',
      venue: order.venue || 'Venue TBD',
      guests: order.guests || null,
      budget: order.budget || '₹1,50,000',
      budgetTier: order.enquiryDetails?.budgetTier || '',
      source: order.enquiryDetails?.source || 'Admin Assigned',
      enquiryDate: order.enquiryDetails?.enquiryDate || '',
      packageType: order.enquiryDetails?.packageType || '',
      selectedServices: Array.isArray(order.enquiryDetails?.selectedServices)
        ? order.enquiryDetails.selectedServices
        : [],
      services: Array.isArray(order.enquiryDetails?.services)
        ? order.enquiryDetails.services
        : [],
      features: Array.isArray(order.enquiryDetails?.features)
        ? order.enquiryDetails.features
        : [],
      preferredContactTime: order.enquiryDetails?.preferredContactTime || '',
      specialInstructions: order.enquiryDetails?.specialInstructions || '',
      specialRequests: order.enquiryDetails?.specialRequests || '',
      payment: order.payment || null,
      sourceOrderId: orderRef,
    };

    if (matchedIdx >= 0) {
      const existing = currentEnquiries[matchedIdx];
      currentEnquiries[matchedIdx] = {
        ...existing,
        ...mappedEventFields,
        city: mappedEventFields.city || existing.city,
        packageType: mappedEventFields.packageType || existing.packageType || '',
        selectedServices:
          mappedEventFields.selectedServices.length > 0
            ? mappedEventFields.selectedServices
            : existing.selectedServices || [],
        services:
          mappedEventFields.services.length > 0
            ? mappedEventFields.services
            : existing.services || [],
        features:
          mappedEventFields.features.length > 0
            ? mappedEventFields.features
            : existing.features || [],
        preferredContactTime:
          mappedEventFields.preferredContactTime || existing.preferredContactTime || '',
        specialInstructions:
          mappedEventFields.specialInstructions || existing.specialInstructions || '',
        specialRequests: mappedEventFields.specialRequests || existing.specialRequests || '',
        adminNote: mappedEventFields.adminNote || existing.adminNote || '',
        notes: order.notes || existing.notes,
        status: mappedStatus,
      };
    } else {
      const custId = `CUST-${orderRef}`;
      const newEnq = {
        id: orderRef,
        customerId: custId,
        customer: order.customerName || 'Customer',
        eventDateIso: '',
        priority: 'High',
        receivedDate: getTodayIso(),
        lastContactedDate: order.assignedRm.assignedAt || 'Just assigned',
        nextFollowUpDate: 'Pending',
        status: mappedStatus,
        notes: order.notes || order.assignedRm.note || 'Assigned from Admin Portal.',
        ...mappedEventFields,
        city: mappedEventFields.city || 'Chennai',
      };
      currentEnquiries.unshift(newEnq);

      const hasCust = currentCustomers.some(
        (c) => c.id === custId || normalizeText(c.email) === normalizeText(order.email)
      );
      if (!hasCust) {
        currentCustomers.unshift({
          id: custId,
          name: order.customerName || 'Customer',
          city: order.city || 'Chennai',
          state: '',
          address: order.venue || '',
          phone: order.phone || '+91 98000 00000',
          email: order.email || 'client@memories9.com',
          source: order.enquiryDetails?.source || 'Admin Assigned',
          assignedTo: order.assignedRm.name,
          registrationDate: getTodayIso(),
          totalEnquiries: 1,
          lifetimeValue: order.budget || '₹0',
          stage: order.status === 'Completed' ? 'Booked Client' : 'Active Proposal',
          notes: order.notes || '',
        });
      }

      currentNotifications.unshift({
        id: `NOTIF-ADMIN-${orderRef}`,
        title: `New RM Assignment (${orderRef})`,
        message: `${order.customerName} (${order.eventType}) assigned to ${order.assignedRm.name} by Admin.`,
        time: 'Just now',
        read: false,
        route: '/my-enquiries',
      });
    }

    if (order.status === 'Completed' || order.status === 'In Progress') {
      const bookingId = `BK-${orderRef}`;
      const hasBooking = currentBookings.some(
        (b) => b.id === bookingId || b.enquiryId === orderRef || b.sourceOrderId === orderRef
      );
      if (!hasBooking && order.status === 'Completed') {
        currentBookings.unshift({
          id: bookingId,
          enquiryId: orderRef,
          sourceOrderId: orderRef,
          title: `${order.eventType || 'Event'} — ${order.customerName}`,
          customer: order.customerName,
          eventDate: order.eventDate || 'TBD',
          venue: order.venue || order.city || 'Venue TBD',
          bookingAmount: order.budget || '₹1,50,000',
          advancePaid: order.payment?.advancePaid || '₹0',
          status: 'Completed',
          assignedTo: order.assignedRm.name,
        });
      }
    }
  }

  rm.memories9_enquiries_v1 = currentEnquiries;
  rm.memories9_customers_v1 = currentCustomers;
  if (currentBookings.length > 0) rm.memories9_bookings_v1 = currentBookings;
  if (currentNotifications.length > 0) rm.memories9_notifications_v1 = currentNotifications;
  if (currentPmOrders.length > 0) rm.memories9_pm_orders_v1 = currentPmOrders;
  if (currentPmNotifications.length > 0) rm.memories9_pm_notifications_v1 = currentPmNotifications;

  return { ...state, rm };
}

/**
 * Maps RM CRM mutations (status updates, verifications, 8-stage booking progress) back into Admin state.
 */
export function bridgeRmToAdmin(state) {
  const admin = { ...(state.admin || {}) };
  const rm = state.rm || {};
  const enquiries = Array.isArray(rm.memories9_enquiries_v1) ? rm.memories9_enquiries_v1 : [];
  const bookings = Array.isArray(rm.memories9_bookings_v1) ? rm.memories9_bookings_v1 : [];
  const quotations = Array.isArray(rm.memories9_quotations_v1) ? rm.memories9_quotations_v1 : [];
  const progressMap = rm.memories9_booking_progress_v1 || {};
  const verifications = rm.memories9_verifications_v3 || {};
  const pmOrders = Array.isArray(rm.memories9_pm_orders_v1) ? rm.memories9_pm_orders_v1 : [];

  if (Array.isArray(rm.memories9_pm_services_v1)) admin.m9_services_tab = rm.memories9_pm_services_v1;
  if (Array.isArray(rm.memories9_pm_products_v1)) admin.m9_products_tab = rm.memories9_pm_products_v1;
  admin.m9_user_quotations = quotations.filter((q) => q && q.status !== 'Draft');

  const currentOrders = Array.isArray(admin.m9_user_orders) ? [...admin.m9_user_orders] : [];
  if (currentOrders.length === 0 && enquiries.length === 0 && pmOrders.length === 0 && admin.m9_user_quotations.length === 0) return { ...state, admin };

  const updatedOrders = currentOrders.map((order) => {
    const orderRef = order.orderId || order.id;
    const linkedPm = pmOrders.find((p) => p.id === orderRef || p.orderId === orderRef);
    if (linkedPm && !order.assignedRm?.name) {
      const pmStage = typeof linkedPm.currentStageIndex === 'number' ? linkedPm.currentStageIndex : 1;
      return {
        ...order,
        status: pmStage >= 9 ? 'Completed' : pmStage >= 2 ? 'In Progress' : order.status,
        currentStageIndex: pmStage,
        stageLabel: linkedPm.status,
        courier: linkedPm.courier || order.courier,
        trackingId: linkedPm.trackingId || order.trackingId,
        assignedPm: linkedPm.assignedPm
          ? {
            name: linkedPm.assignedPm,
            updatedAt: getTodayIso(),
          }
          : order.assignedPm,
      };
    }

    const linkedEnq = enquiries.find(
      (e) =>
        e.id === orderRef ||
        e.sourceOrderId === orderRef ||
        (e.customer && normalizeText(e.customer) === normalizeText(order.customerName))
    );
    const linkedBkg = bookings.find(
      (b) =>
        b.enquiryId === linkedEnq?.id ||
        b.sourceOrderId === orderRef ||
        (b.customer && normalizeText(b.customer) === normalizeText(order.customerName))
    );
    const linkedQuote = admin.m9_user_quotations.find(
      (q) =>
        (q.enquiryId && (q.enquiryId === orderRef || q.enquiryId === order.linkedEnquiryId || q.enquiryId === linkedEnq?.id)) ||
        (q.customer && normalizeText(q.customer) === normalizeText(order.customerName))
    ) || null;

    if (!linkedEnq && !linkedBkg && !linkedQuote) return order;

    const prog = linkedBkg ? progressMap[linkedBkg.id] : null;
    const ver = linkedEnq ? verifications[linkedEnq.id] : null;

    let nextStatus = order.status;
    if (prog?.stages?.delivered?.completed || linkedBkg?.status === 'Completed') {
      nextStatus = 'Completed';
    } else if (
      linkedBkg?.status === 'Confirmed' ||
      linkedEnq?.status === 'Confirmed' ||
      linkedEnq?.status === 'Negotiation' ||
      linkedEnq?.status === 'Quotation Sent' ||
      linkedEnq?.status === 'Follow-up Required' ||
      linkedEnq?.status === 'Contacted'
    ) {
      nextStatus = 'In Progress';
    }

    let nextChecklist = order.checklist;
    if (Array.isArray(order.checklist) && prog?.stages) {
      const stageKeys = ['bookingConfirmed', 'advancePaid', 'locationChecked', 'photoEditing', 'delivered'];
      nextChecklist = order.checklist.map((item, idx) => ({
        ...item,
        done: Boolean(prog.stages[stageKeys[idx]]?.completed) || item.done,
      }));
    } else if (Array.isArray(order.checklist) && ver?.checklist) {
      const verDone = Object.values(ver.checklist).filter(Boolean).length;
      if (verDone > 0) {
        nextChecklist = order.checklist.map((item, idx) => ({
          ...item,
          done: idx < verDone ? true : item.done,
        }));
      }
    }

    const nextPayment = { ...(order.payment || {}) };
    if (ver?.approval?.status === 'Payment Verified' || ver?.approval?.status === 'Confirmed Booking') {
      nextPayment.paymentStatus = 'Paid';
    }
    if (prog?.stages?.delivered?.completed) {
      nextPayment.balanceReceived = true;
      nextPayment.paymentStatus = 'Paid';
    }

    return {
      ...order,
      linkedEnquiryId: linkedEnq?.id || order.linkedEnquiryId,
      status: nextStatus,
      quotation: linkedQuote || order.quotation || null,
      checklist: nextChecklist,
      payment: nextPayment,
      assignedRm:
        order.assignedRm ||
        (linkedEnq?.assignedTo
          ? {
            id: 'rm-synced',
            name: linkedEnq.assignedTo,
            region: linkedEnq.city || 'General',
            assignedAt: linkedEnq.receivedDate || getTodayIso(),
            note: linkedEnq.notes || '',
          }
          : null),
    };
  });

  // Surface newly created RM enquiries into Admin Orders list if they are not already represented
  for (const enq of enquiries) {
    const alreadyExists = updatedOrders.some(
      (o) =>
        o.orderId === enq.id ||
        o.orderId === enq.sourceOrderId ||
        o.linkedEnquiryId === enq.id ||
        normalizeText(o.customerName) === normalizeText(enq.customer)
    );
    if (!alreadyExists) {
      const enqQuote = admin.m9_user_quotations.find(
        (q) =>
          q.enquiryId === enq.id ||
          (q.customer && normalizeText(q.customer) === normalizeText(enq.customer))
      ) || null;
      updatedOrders.unshift({
        id: enq.id,
        orderId: enq.id,
        linkedEnquiryId: enq.id,
        quotation: enqQuote,
        customerName: enq.customer,
        email: enq.email || 'client@memories9.com',
        phone: enq.phone || '+91 98000 00000',
        city: enq.city || 'Bengaluru',
        eventType: enq.category || 'Photography',
        eventDate: enq.eventDate || 'TBD',
        budget: enq.budget || '₹1,50,000',
        guests: 150,
        venue: enq.venue || 'TBD',
        notes: enq.notes || '',
        status: enq.status === 'Confirmed' ? 'In Progress' : enq.status === 'New' ? 'Assigned' : 'In Progress',
        assignedRm: enq.assignedTo
          ? {
            id: 'rm-synced',
            name: enq.assignedTo,
            region: enq.city || 'General',
            assignedAt: enq.receivedDate || getTodayIso(),
            note: enq.notes || '',
          }
          : null,
        checklist: [
          { id: 'chk-1', label: 'Initial customer call & requirement confirmation', done: enq.status !== 'New' },
          { id: 'chk-2', label: 'Venue & theme moodboard finalized', done: ['Quotation Sent', 'Negotiation', 'Confirmed'].includes(enq.status) },
          { id: 'chk-3', label: 'Vendor quote & budget approved', done: enq.status === 'Confirmed' },
          { id: 'chk-4', label: 'Advance payment verified', done: enq.status === 'Confirmed' },
          { id: 'chk-5', label: 'Final event execution & handover', done: false },
        ],
        payment: {
          totalAmount: enq.budget || '₹1,50,000',
          advancePaid: '₹0',
          balanceDue: enq.budget || '₹1,50,000',
          balanceReceivedAmount: '₹0',
          balanceReceived: false,
          method: 'UPI',
          transactionId: `TXN-${enq.id}`,
          paymentStatus: enq.status === 'Confirmed' ? 'Paid' : 'Pending',
        },
        enquiryDetails: {
          source: enq.source || 'RM CRM',
          enquiryDate: enq.receivedDate || getTodayIso(),
          packageType: enq.category || 'Event Coverage',
          specialRequests: enq.notes || '',
        },
      });
    }
  }

  admin.m9_user_orders = updatedOrders;
  return { ...state, admin };
}

export function applyAdminPatch(currentState, patch = {}, updatedBy = 'admin') {
  const nextAdmin = {
    ...(currentState.admin || {}),
    ...patch,
  };
  if (patch.m9_user_orders) {
    nextAdmin._bookingsOnly = false;
  }
  const nextState = {
    ...currentState,
    revision: Number(currentState.revision || 0) + 1,
    updatedAt: new Date().toISOString(),
    updatedBy,
    admin: nextAdmin,
  };
  return bridgeAdminToRm(nextState);
}

export function applyCustomerBookingToAdmin(currentState, order) {
  const currentOrders = Array.isArray(currentState.admin?.m9_user_orders)
    ? currentState.admin.m9_user_orders
    : [];
  const hadInitializedOrders =
    currentOrders.length > 0 && currentState.admin?._bookingsOnly !== true;
  const deduped = currentOrders.filter(
    (o) => o.orderId !== order.orderId && o.id !== order.id
  );
  const nextOrders = [order, ...deduped];

  return {
    ...currentState,
    revision: Number(currentState.revision || 0) + 1,
    updatedAt: new Date().toISOString(),
    updatedBy: 'customer_booking',
    admin: {
      ...(currentState.admin || {}),
      m9_user_orders: nextOrders,
      _bookingsOnly: !hadInitializedOrders,
    },
  };
}

export function applyRmPatch(currentState, patch = {}, updatedBy = 'rm') {
  const nextState = {
    ...currentState,
    revision: Number(currentState.revision || 0) + 1,
    updatedAt: new Date().toISOString(),
    updatedBy,
    rm: {
      ...(currentState.rm || {}),
      ...patch,
    },
  };
  return bridgeRmToAdmin(nextState);
}
