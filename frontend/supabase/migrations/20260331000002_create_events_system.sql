-- Create events table
CREATE TABLE IF NOT EXISTS public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ,
  location TEXT,
  location_type TEXT DEFAULT 'physical' CHECK (location_type IN ('physical', 'online')),
  capacity INTEGER,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'cancelled', 'completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

-- Events are viewable by everyone if published
CREATE POLICY "Published events are viewable by everyone"
  ON public.events FOR SELECT
  USING (status = 'published' OR organization_id IN (
    SELECT id FROM public.organizations WHERE user_id = auth.uid()
  ));

-- Org owners can manage their events
CREATE POLICY "Org owners can manage events"
  ON public.events FOR ALL
  USING (organization_id IN (
    SELECT id FROM public.organizations WHERE user_id = auth.uid()
  ));

-- Updated_at trigger
CREATE TRIGGER update_events_updated_at
  BEFORE UPDATE ON public.events
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Create event RSVPs table
CREATE TABLE IF NOT EXISTS public.event_rsvps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID REFERENCES public.events(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(event_id, user_id)
);

ALTER TABLE public.event_rsvps ENABLE ROW LEVEL SECURITY;

-- Users can view their own RSVPs
CREATE POLICY "Users can view RSVPs"
  ON public.event_rsvps FOR SELECT
  USING (
    user_id = auth.uid() OR 
    event_id IN (
      SELECT e.id FROM public.events e
      JOIN public.organizations o ON e.organization_id = o.id
      WHERE o.user_id = auth.uid()
    )
  );

-- Users can create RSVPs
CREATE POLICY "Users can create RSVPs"
  ON public.event_rsvps FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- Users can update their RSVPs
CREATE POLICY "Users can update own RSVPs"
  ON public.event_rsvps FOR UPDATE
  USING (user_id = auth.uid());

-- Org owners can update RSVPs for their events
CREATE POLICY "Org owners can manage event RSVPs"
  ON public.event_rsvps FOR UPDATE
  USING (
    event_id IN (
      SELECT e.id FROM public.events e
      JOIN public.organizations o ON e.organization_id = o.id
      WHERE o.user_id = auth.uid()
    )
  );

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_events_org ON public.events(organization_id);
CREATE INDEX IF NOT EXISTS idx_events_status ON public.events(status);
CREATE INDEX IF NOT EXISTS idx_events_start_time ON public.events(start_time);
CREATE INDEX IF NOT EXISTS idx_rsvps_event ON public.event_rsvps(event_id);
CREATE INDEX IF NOT EXISTS idx_rsvps_user ON public.event_rsvps(user_id);
