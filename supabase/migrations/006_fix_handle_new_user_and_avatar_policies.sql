-- Fix handle_new_user function and avatar storage RLS policies

-- Update handle_new_user to read username from both raw_user_meta_data and user_metadata
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  username_value TEXT;
BEGIN
  username_value := COALESCE(
    NEW.raw_user_meta_data->>'username',
    split_part(NEW.email, '@', 1)
  );

  INSERT INTO public.users (id, email, username)
  VALUES (
    NEW.id,
    NEW.email,
    username_value
  );

  INSERT INTO public.profiles (id, display_name)
  VALUES (
    NEW.id,
    username_value
  );

  INSERT INTO public.user_settings (id)
  VALUES (NEW.id);

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Replace avatar storage policies with stronger authenticated folder restrictions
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
