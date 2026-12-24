# Memories 9 — Quotation Workflow

1. **Creation (`POST /api/rm/event-enquiries/:id/quotations`):** Assigned RM (or Admin) submits `title`, `items[]`, `discountAmount`, `taxRate`, `validUntil`, `notes`, `terms`, and `status` (`'Draft'` or `'Sent'`).
2. **Server-Side Pricing:** Backend computes `subtotal_amount`, `discount_amount`, `tax_amount`, and `total_amount` from `quantity * unit_price` (never trusting frontend totals) and inserts `quotations` + `quotation_items`.
3. **Draft Privacy:** `Draft` quotations are hidden from customers by RLS (`status <> 'Draft'`).
4. **Customer Response (`PATCH /api/customer/quotations/:id/respond`):** Customer may only set `'Viewed'`, `'Approved'`, or `'Rejected'` (enforced by RLS + `guard_customer_protected_columns` trigger).
