CREATE TABLE IF NOT EXISTS native_rooms (
 code TEXT PRIMARY KEY NOT NULL,
 host_token TEXT NOT NULL UNIQUE,
 guest_token TEXT UNIQUE,
 rev INTEGER NOT NULL DEFAULT 0,
 expires_at INTEGER NOT NULL,
 data TEXT NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS idx_native_room_expiry ON native_rooms(expires_at);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS native_rate_window (
 bucket INTEGER PRIMARY KEY NOT NULL,
 total INTEGER NOT NULL DEFAULT 0
);
