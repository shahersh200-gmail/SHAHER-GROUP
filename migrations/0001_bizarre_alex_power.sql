CREATE TABLE `draw_entries_purchases` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`club_membership_id` integer NOT NULL,
	`entries_count` integer NOT NULL,
	`total_amount` real NOT NULL,
	`payment_method` text NOT NULL,
	`payment_receipt_url` text NOT NULL,
	`status` text DEFAULT 'pending',
	`created_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`club_membership_id`) REFERENCES `club_memberships`(`id`) ON UPDATE no action ON DELETE no action
);
