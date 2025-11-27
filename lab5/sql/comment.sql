CREATE TABLE "comment" (
                           id INTEGER PRIMARY KEY AUTOINCREMENT,
                           post_id INTEGER NOT NULL,
                           author TEXT NOT NULL,
                           content TEXT NOT NULL,
                           created_at DATETIME NOT NULL,
                           FOREIGN KEY (post_id) REFERENCES "post" (id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS post_id_idx ON "comment" (post_id);