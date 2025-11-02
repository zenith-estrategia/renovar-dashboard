-- Create costureiras table
CREATE TABLE IF NOT EXISTS public.costureiras (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Add RLS policies
ALTER TABLE public.costureiras ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable read access for all users" ON public.costureiras
  FOR SELECT USING (true);

CREATE POLICY "Enable insert access for all users" ON public.costureiras
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Enable update access for all users" ON public.costureiras
  FOR UPDATE USING (true);

CREATE POLICY "Enable delete access for all users" ON public.costureiras
  FOR DELETE USING (true);

-- Insert default seamstresses
INSERT INTO public.costureiras (name) VALUES
  ('Maria Silva'),
  ('Ana Santos'),
  ('Joana Costa'),
  ('Carla Oliveira')
ON CONFLICT DO NOTHING;

