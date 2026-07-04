-- Add admin role to users
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT FALSE;

CREATE INDEX IF NOT EXISTS idx_users_is_admin ON public.users(is_admin) WHERE is_admin = TRUE;

-- Helper function to check admin status
CREATE OR REPLACE FUNCTION public.is_admin_user()
RETURNS BOOLEAN AS $$
  SELECT COALESCE(
    (SELECT is_admin FROM public.users WHERE id = auth.uid()),
    FALSE
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE SET search_path = public;

-- Enable RLS on content tables for admin write policies
ALTER TABLE public.vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tracks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.magical_abilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tournaments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leaderboards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_logs ENABLE ROW LEVEL SECURITY;

-- Admin write policies for vehicles
CREATE POLICY "Admins can insert vehicles" ON public.vehicles
  FOR INSERT WITH CHECK (public.is_admin_user());

CREATE POLICY "Admins can update vehicles" ON public.vehicles
  FOR UPDATE USING (public.is_admin_user());

CREATE POLICY "Admins can delete vehicles" ON public.vehicles
  FOR DELETE USING (public.is_admin_user());

-- Admin write policies for tracks
CREATE POLICY "Admins can insert tracks" ON public.tracks
  FOR INSERT WITH CHECK (public.is_admin_user());

CREATE POLICY "Admins can update tracks" ON public.tracks
  FOR UPDATE USING (public.is_admin_user());

CREATE POLICY "Admins can delete tracks" ON public.tracks
  FOR DELETE USING (public.is_admin_user());

-- Admin write policies for abilities
CREATE POLICY "Admins can insert abilities" ON public.magical_abilities
  FOR INSERT WITH CHECK (public.is_admin_user());

CREATE POLICY "Admins can update abilities" ON public.magical_abilities
  FOR UPDATE USING (public.is_admin_user());

CREATE POLICY "Admins can delete abilities" ON public.magical_abilities
  FOR DELETE USING (public.is_admin_user());

-- Admin write policies for tournaments
CREATE POLICY "Admins can insert tournaments" ON public.tournaments
  FOR INSERT WITH CHECK (public.is_admin_user());

CREATE POLICY "Admins can update tournaments" ON public.tournaments
  FOR UPDATE USING (public.is_admin_user());

CREATE POLICY "Admins can delete tournaments" ON public.tournaments
  FOR DELETE USING (public.is_admin_user());

-- Admin write policies for leaderboards
CREATE POLICY "Admins can insert leaderboards" ON public.leaderboards
  FOR INSERT WITH CHECK (public.is_admin_user());

CREATE POLICY "Admins can update leaderboards" ON public.leaderboards
  FOR UPDATE USING (public.is_admin_user());

CREATE POLICY "Admins can delete leaderboards" ON public.leaderboards
  FOR DELETE USING (public.is_admin_user());

-- Admin logs policies
CREATE POLICY "Admins can view admin logs" ON public.admin_logs
  FOR SELECT USING (public.is_admin_user());

CREATE POLICY "Admins can insert admin logs" ON public.admin_logs
  FOR INSERT WITH CHECK (public.is_admin_user() AND auth.uid() = admin_id);

-- Function to log admin actions
CREATE OR REPLACE FUNCTION public.log_admin_action(
  p_action VARCHAR(100),
  p_target_type VARCHAR(50) DEFAULT NULL,
  p_target_id UUID DEFAULT NULL,
  p_details JSONB DEFAULT '{}'::jsonb
)
RETURNS UUID AS $$
DECLARE
  log_id UUID;
BEGIN
  IF NOT public.is_admin_user() THEN
    RAISE EXCEPTION 'Unauthorized: admin access required';
  END IF;

  INSERT INTO public.admin_logs (admin_id, action, target_type, target_id, details)
  VALUES (auth.uid(), p_action, p_target_type, p_target_id, p_details)
  RETURNING id INTO log_id;

  RETURN log_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;
