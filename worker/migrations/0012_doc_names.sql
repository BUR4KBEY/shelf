-- Readable words in front of a doc's id: /view/<name>-<id>. The id is the secret part, so a name needs no password,
-- and it is never looked up on its own: no index, and not unique.
ALTER TABLE docs ADD COLUMN name TEXT;
