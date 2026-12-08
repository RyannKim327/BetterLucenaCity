-- Add Data Controller role.
-- Data Controller = Data Collaborator + Data Validator capabilities, but cannot
-- approve their own posted data/discussions. Maintainers/Head Maintainers may
-- approve their own posts.

ALTER TYPE "user_type" ADD VALUE IF NOT EXISTS 'Data Controller';

-- Recreate enforce_approved with the same logic (no behavioral change needed:
-- it only gates self-approve/elevation to Maintainer/Head Maintainer and
-- prevents role elevation into Head/Maintainer). Data Controller is not
-- elevated here and remains allowed as a self-selected pending role.
CREATE OR REPLACE FUNCTION public.enforce_approved()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  -- Normalize: treat empty string as NULL (defensive)
  IF NEW.user_type::text = '' THEN
    NEW.user_type := NULL;
  END IF;

  IF OLD.approved IS DISTINCT FROM NEW.approved THEN
    IF NOT public.is_maintainer() AND auth.uid() = OLD.id THEN
      NEW.approved := OLD.approved;
    END IF;
  END IF;

  -- Prevent non-maintainer from elevating own role to Head/Maintainer
  -- Cast to text before comparing to avoid enum input errors and to be safe
  IF NOT public.is_maintainer()
     AND auth.uid() = OLD.id
     AND NEW.user_type::text IN ('Head Maintainer', 'Maintainer')
     AND COALESCE(OLD.user_type::text, '') NOT IN ('Head Maintainer', 'Maintainer') THEN
      -- Revert the elevation attempt
      NEW.user_type := OLD.user_type;
      NEW.approved := false;
  END IF;

  RETURN NEW;
END;
$$;

COMMENT ON TYPE "user_type" IS 'Head Maintainer, Maintainer, Data Collaborator, Data Validator, Data Controller (collaborator+validator, cannot approve own discussions), Tester';
