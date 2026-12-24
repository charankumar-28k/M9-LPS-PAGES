-- ============================================================================
-- Migration 10: Split Public Catalogue SELECT Policies for anon vs authenticated
-- Prevents PostgreSQL from checking EXECUTE on public.is_staff() for anon role
-- ============================================================================

DROP POLICY IF EXISTS "Public read active event categories" ON public.event_categories;
CREATE POLICY "Anon read active event categories" ON public.event_categories
  FOR SELECT TO anon USING (is_active = TRUE);
CREATE POLICY "Authenticated read event categories" ON public.event_categories
  FOR SELECT TO authenticated USING (is_active = TRUE OR public.is_staff());

DROP POLICY IF EXISTS "Public read active product categories" ON public.product_categories;
CREATE POLICY "Anon read active product categories" ON public.product_categories
  FOR SELECT TO anon USING (is_active = TRUE);
CREATE POLICY "Authenticated read product categories" ON public.product_categories
  FOR SELECT TO authenticated USING (is_active = TRUE OR public.is_staff());

DROP POLICY IF EXISTS "Public read available products" ON public.products;
CREATE POLICY "Anon read available products" ON public.products
  FOR SELECT TO anon USING (status = 'Available');
CREATE POLICY "Authenticated read products" ON public.products
  FOR SELECT TO authenticated USING (status = 'Available' OR public.is_staff());

DROP POLICY IF EXISTS "Public read active product variants" ON public.product_variants;
CREATE POLICY "Anon read active product variants" ON public.product_variants
  FOR SELECT TO anon USING (is_active = TRUE);
CREATE POLICY "Authenticated read product variants" ON public.product_variants
  FOR SELECT TO authenticated USING (is_active = TRUE OR public.is_staff());
