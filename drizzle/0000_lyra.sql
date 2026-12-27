CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL,
    account_id TEXT NOT NULL UNIQUE
  );
--> statement-breakpoint
  CREATE TABLE IF NOT EXISTS requests (
    id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id),
    property TEXT NOT NULL, area INTEGER NOT NULL, style TEXT NOT NULL, service TEXT NOT NULL,
    budget TEXT NOT NULL, location TEXT NOT NULL, notes TEXT NOT NULL,
    submission TEXT NOT NULL UNIQUE, status TEXT NOT NULL DEFAULT 'new', created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
--> statement-breakpoint
  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY, request_id INTEGER NOT NULL UNIQUE REFERENCES requests(id),
    title TEXT NOT NULL, phase TEXT NOT NULL DEFAULT 'concept'
  );
--> statement-breakpoint
  CREATE TABLE IF NOT EXISTS updates (
    id INTEGER PRIMARY KEY, project_id INTEGER NOT NULL REFERENCES projects(id),
    body TEXT NOT NULL, created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
--> statement-breakpoint
  CREATE TABLE IF NOT EXISTS files (
    id INTEGER PRIMARY KEY, request_id INTEGER NOT NULL REFERENCES requests(id),
    name TEXT NOT NULL, mime TEXT NOT NULL, object_key TEXT NOT NULL, label TEXT NOT NULL
  );
--> statement-breakpoint
  CREATE TABLE IF NOT EXISTS slots (
    id INTEGER PRIMARY KEY, starts TEXT NOT NULL UNIQUE, active INTEGER NOT NULL DEFAULT 1
  );
--> statement-breakpoint
  CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY, slot_id INTEGER NOT NULL REFERENCES slots(id),
    user_id INTEGER NOT NULL REFERENCES users(id), status TEXT NOT NULL DEFAULT 'reserved'
  );
--> statement-breakpoint
  CREATE UNIQUE INDEX IF NOT EXISTS one_booking_per_slot
    ON bookings(slot_id) WHERE status != 'cancelled';
--> statement-breakpoint
  CREATE TABLE IF NOT EXISTS portfolio (
    id INTEGER PRIMARY KEY, title TEXT NOT NULL, category TEXT NOT NULL,
    description TEXT NOT NULL, published INTEGER NOT NULL DEFAULT 0,
    example TEXT NOT NULL DEFAULT '', submission TEXT UNIQUE
  );
--> statement-breakpoint
  CREATE TABLE IF NOT EXISTS photos (
    id INTEGER PRIMARY KEY, portfolio_id INTEGER NOT NULL REFERENCES portfolio(id),
    mime TEXT NOT NULL, object_key TEXT NOT NULL
  );
--> statement-breakpoint
  CREATE TABLE IF NOT EXISTS pricing (
    id INTEGER PRIMARY KEY CHECK(id = 1), concept REAL NOT NULL,
    design REAL NOT NULL, supervision REAL NOT NULL, exchange REAL NOT NULL,
    effective TEXT NOT NULL, example INTEGER NOT NULL
  );
--> statement-breakpoint
  INSERT OR IGNORE INTO pricing VALUES(1, 120, 250, 400, 50, '', 1);
