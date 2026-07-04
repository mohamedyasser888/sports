-- Fix verification issues

-- Add missing RLS INSERT policies for tournaments (for authenticated users)
CREATE POLICY "Authenticated users can insert tournaments" ON public.tournaments
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Add missing RLS INSERT policies for rooms (for authenticated users)
CREATE POLICY "Authenticated users can insert rooms" ON public.rooms
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Add missing RLS INSERT policies for transactions (for authenticated users)
CREATE POLICY "Authenticated users can insert transactions" ON public.transactions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Fix generate_code function to use correct substring syntax
CREATE OR REPLACE FUNCTION public.generate_code(length INTEGER DEFAULT 8)
RETURNS VARCHAR AS $$
DECLARE
  chars VARCHAR := 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  result VARCHAR := '';
  i INTEGER;
BEGIN
  FOR i IN 1..length LOOP
    result := result || substring(chars FROM floor(random() * length(chars) + 1)::integer FOR 1);
  END LOOP;
  RETURN result;
END;
$$ LANGUAGE plpgsql;

-- Fix handle_new_user trigger to properly set username in profile
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, username)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(
      NEW.raw_user_meta_data->>'username',
      NEW.user_metadata->>'username',
      split_part(NEW.email, '@', 1)
    )
  );
  
  INSERT INTO public.profiles (id, display_name)
  VALUES (
    NEW.id,
    COALESCE(
      NEW.raw_user_meta_data->>'username',
      NEW.user_metadata->>'username',
      split_part(NEW.email, '@', 1)
    )
  );
  
  INSERT INTO public.user_settings (id)
  VALUES (NEW.id);
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Fix storage policy issues for avatars bucket
DROP POLICY IF EXISTS "Avatar Public Read" ON storage.objects;
DROP POLICY IF EXISTS "Avatar User Upload" ON storage.objects;
DROP POLICY IF EXISTS "Avatar User Update" ON storage.objects;
DROP POLICY IF EXISTS "Avatar User Delete" ON storage.objects;
DROP POLICY IF EXISTS "Reject invalid file types" ON storage.objects;
DROP POLICY IF EXISTS "Users can only access own avatars folder" ON storage.objects;

CREATE POLICY "Avatar Public Read"
  ON storage.objects FOR SELECT
  TO public
  USING (
    bucket_id = 'avatars' AND
    name ~* '^public/'
  );

CREATE POLICY "Avatar User Read"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'avatars' AND
    auth.uid()::text = split_part(name, '/', 1)
  );

CREATE POLICY "Avatar User Upload"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'avatars' AND
    auth.uid()::text = split_part(name, '/', 1) AND
    name ~* '\.(png|jpg|jpeg|webp|gif|avif)$'
  );

CREATE POLICY "Avatar User Update"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'avatars' AND
    auth.uid()::text = split_part(name, '/', 1)
  );

CREATE POLICY "Avatar User Delete"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'avatars' AND
    auth.uid()::text = split_part(name, '/', 1)
  );
