-- The random part of a doc's links, apart from its id: re-rolling it retires every old reader link while API keys, the
-- CLI's saved mappings and the dashboard keep the id. Every doc starts with its id, so today's links keep working.
ALTER TABLE docs ADD COLUMN tail TEXT;
UPDATE docs SET tail = id;
CREATE UNIQUE INDEX docs_tail ON docs(tail);
