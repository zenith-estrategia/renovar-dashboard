-- Enable Row Level Security on all tables
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.costureiras ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Authenticated users can view all clients" ON public.clients;
DROP POLICY IF EXISTS "Authenticated users can insert clients" ON public.clients;
DROP POLICY IF EXISTS "Authenticated users can update clients" ON public.clients;
DROP POLICY IF EXISTS "Authenticated users can delete clients" ON public.clients;

DROP POLICY IF EXISTS "Authenticated users can view all services" ON public.services;
DROP POLICY IF EXISTS "Authenticated users can insert services" ON public.services;
DROP POLICY IF EXISTS "Authenticated users can update services" ON public.services;
DROP POLICY IF EXISTS "Authenticated users can delete services" ON public.services;

DROP POLICY IF EXISTS "Authenticated users can view all costureiras" ON public.costureiras;
DROP POLICY IF EXISTS "Authenticated users can insert costureiras" ON public.costureiras;
DROP POLICY IF EXISTS "Authenticated users can update costureiras" ON public.costureiras;
DROP POLICY IF EXISTS "Authenticated users can delete costureiras" ON public.costureiras;

-- Policies for clients table
-- All authenticated users can perform all operations
CREATE POLICY "Authenticated users can view all clients"
ON public.clients FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Authenticated users can insert clients"
ON public.clients FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Authenticated users can update clients"
ON public.clients FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

CREATE POLICY "Authenticated users can delete clients"
ON public.clients FOR DELETE
TO authenticated
USING (true);

-- Policies for services table
-- All authenticated users can perform all operations
CREATE POLICY "Authenticated users can view all services"
ON public.services FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Authenticated users can insert services"
ON public.services FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Authenticated users can update services"
ON public.services FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

CREATE POLICY "Authenticated users can delete services"
ON public.services FOR DELETE
TO authenticated
USING (true);

-- Policies for costureiras table
-- All authenticated users can perform all operations
CREATE POLICY "Authenticated users can view all costureiras"
ON public.costureiras FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Authenticated users can insert costureiras"
ON public.costureiras FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Authenticated users can update costureiras"
ON public.costureiras FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

CREATE POLICY "Authenticated users can delete costureiras"
ON public.costureiras FOR DELETE
TO authenticated
USING (true);

