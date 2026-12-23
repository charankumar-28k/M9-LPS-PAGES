# Memories 9 — Database Entity-Relationship Diagram

```mermaid
erDiagram
    profiles ||--o{ user_roles : "has"
    profiles ||--o{ customer_addresses : "owns"
    profiles ||--o{ event_enquiries : "submits"
    event_categories ||--o{ event_enquiries : "categorizes"
    event_venues ||--o{ event_enquiries : "hosts"

    event_enquiries ||--o| rm_assignments : "assigned_to_rm"
    profiles ||--o{ rm_assignments : "rm_or_admin"
    event_enquiries ||--o{ rm_followups : "has"
    event_enquiries ||--o{ rm_tasks : "tracks"
    event_enquiries ||--o{ rm_communications : "logs"
    event_enquiries ||--o{ quotations : "generates"
    quotations ||--o{ quotation_items : "contains"
    event_enquiries ||--o| event_bookings : "confirms_into"
    quotations ||--o| event_bookings : "quoted_by"
    event_bookings ||--o{ booking_progress : "tracks_8_stages"

    product_categories ||--o{ products : "groups"
    products ||--o{ product_variants : "offers"
    profiles ||--o| carts : "owns"
    carts ||--o{ cart_items : "contains"
    products ||--o{ cart_items : "referenced_in"

    profiles ||--o{ product_orders : "places"
    product_orders ||--o{ product_order_items : "contains"
    products ||--o{ product_order_items : "ordered_as"
    product_orders ||--o| pm_assignments : "owned_by_pm"
    product_orders ||--o{ product_order_progress : "tracks_10_stages"

    product_orders ||--o{ payment_transactions : "paid_by"
    event_bookings ||--o{ payment_transactions : "paid_by"
    payment_transactions ||--o{ payment_webhook_events : "verified_by"
    product_orders ||--o{ production_jobs : "manufactured_via"
    product_orders ||--o{ quality_checks : "inspected_by"
    product_orders ||--o| deliveries : "shipped_via"

    event_bookings ||--o{ galleries : "delivers"
    profiles ||--o{ media_assets : "owns"
    profiles ||--o{ notifications : "receives"
    profiles ||--o{ support_tickets : "opens"
    profiles ||--o{ loyalty_ledger : "earns_redeems"
```
