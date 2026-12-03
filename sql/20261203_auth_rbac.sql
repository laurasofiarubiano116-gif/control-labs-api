-- Ejecutar una sola vez sobre la base ControlLabs existente.
-- Los préstamos anteriores quedan sin propietario y solo ADMIN podrá consultarlos.
ALTER TABLE loans
  ADD COLUMN IF NOT EXISTS guarda_id INTEGER,
  ADD COLUMN IF NOT EXISTS instructor_id INTEGER,
  ADD COLUMN IF NOT EXISTS room_id INTEGER;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'loans_guarda_id_fkey'
      AND conrelid = 'loans'::regclass
  ) THEN
    ALTER TABLE loans
      ADD CONSTRAINT loans_guarda_id_fkey
      FOREIGN KEY (guarda_id) REFERENCES users(id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'loans_instructor_id_fkey'
      AND conrelid = 'loans'::regclass
  ) THEN
    ALTER TABLE loans
      ADD CONSTRAINT loans_instructor_id_fkey
      FOREIGN KEY (instructor_id) REFERENCES users(id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'loans_room_id_fkey'
      AND conrelid = 'loans'::regclass
  ) THEN
    ALTER TABLE loans
      ADD CONSTRAINT loans_room_id_fkey
      FOREIGN KEY (room_id) REFERENCES environments(id);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS loans_guarda_id_idx ON loans(guarda_id);
CREATE INDEX IF NOT EXISTS loans_instructor_id_idx ON loans(instructor_id);
CREATE INDEX IF NOT EXISTS loans_room_id_idx ON loans(room_id);

-- Conserva los roles previos y habilita los nuevos.
DO $$
DECLARE check_name TEXT;
BEGIN
  FOR check_name IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'users'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) ILIKE '%rol%'
  LOOP
    EXECUTE format('ALTER TABLE users DROP CONSTRAINT %I', check_name);
  END LOOP;

  ALTER TABLE users
    ADD CONSTRAINT users_rol_allowed_check
    CHECK (rol IN ('estudiante', 'docente', 'admin', 'guarda', 'instructor'));
END $$;
