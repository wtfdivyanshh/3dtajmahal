CREATE TABLE `notes` (
	`seq` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`room` text NOT NULL,
	`sender` text NOT NULL,
	`label` text NOT NULL,
	`dest` text NOT NULL,
	`body` text NOT NULL,
	`stamp` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `room_seq` ON `notes` (`room`,`seq`);--> statement-breakpoint
CREATE INDEX `expires` ON `notes` (`stamp`);--> statement-breakpoint
CREATE TABLE `visitors` (
	`id` text PRIMARY KEY NOT NULL,
	`room` text NOT NULL,
	`label` text NOT NULL,
	`state` text NOT NULL,
	`seen` integer NOT NULL,
	`said` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `active_room` ON `visitors` (`room`,`seen`);--> statement-breakpoint
CREATE INDEX `last_seen` ON `visitors` (`seen`);