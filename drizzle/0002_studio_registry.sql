CREATE TABLE studio_clients (
  id INTEGER PRIMARY KEY, user_id INTEGER UNIQUE REFERENCES users(id),
  name TEXT NOT NULL, email TEXT NOT NULL DEFAULT '', phone TEXT NOT NULL DEFAULT '', notes TEXT NOT NULL DEFAULT ''
);
--> statement-breakpoint
CREATE TABLE studio_properties (
  id INTEGER PRIMARY KEY, client_id INTEGER NOT NULL REFERENCES studio_clients(id),
  request_id INTEGER UNIQUE REFERENCES requests(id),
  name TEXT NOT NULL, kind TEXT NOT NULL, area REAL NOT NULL CHECK(area>0), location TEXT NOT NULL,
  condition TEXT NOT NULL DEFAULT ''
);
--> statement-breakpoint
CREATE INDEX studio_properties_client ON studio_properties(client_id);
--> statement-breakpoint
CREATE TABLE studio_designs (
  id INTEGER PRIMARY KEY, property_id INTEGER NOT NULL REFERENCES studio_properties(id),
  request_id INTEGER UNIQUE REFERENCES requests(id),
  title TEXT NOT NULL, style TEXT NOT NULL, budget TEXT NOT NULL, notes TEXT NOT NULL DEFAULT '',
  phase TEXT NOT NULL DEFAULT 'new'
);
--> statement-breakpoint
CREATE INDEX studio_designs_property ON studio_designs(property_id);
--> statement-breakpoint
CREATE TABLE studio_rooms (
  id INTEGER PRIMARY KEY, design_id INTEGER NOT NULL REFERENCES studio_designs(id),
  position INTEGER NOT NULL, kind TEXT NOT NULL, area REAL CHECK(area>0), dimensions TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '', UNIQUE(design_id,position), UNIQUE(id,design_id)
);
--> statement-breakpoint
CREATE TABLE studio_materials (
  category TEXT NOT NULL, value TEXT NOT NULL, color_code TEXT, enabled INTEGER NOT NULL DEFAULT 1 CHECK(enabled IN (0,1)), PRIMARY KEY(category,value)
);
--> statement-breakpoint
CREATE TABLE studio_choices (
  room_id INTEGER NOT NULL REFERENCES studio_rooms(id), category TEXT NOT NULL, value TEXT NOT NULL,
  priority INTEGER NOT NULL, PRIMARY KEY(room_id,category,priority),
  UNIQUE(room_id,category,value), FOREIGN KEY(category,value) REFERENCES studio_materials(category,value)
);
--> statement-breakpoint
CREATE TABLE studio_files (
  id INTEGER PRIMARY KEY, design_id INTEGER NOT NULL REFERENCES studio_designs(id),
  room_id INTEGER, name TEXT NOT NULL, mime TEXT NOT NULL, object_key TEXT NOT NULL UNIQUE,
  kind TEXT NOT NULL, FOREIGN KEY(room_id,design_id) REFERENCES studio_rooms(id,design_id)
);
--> statement-breakpoint
CREATE INDEX studio_files_design ON studio_files(design_id);
