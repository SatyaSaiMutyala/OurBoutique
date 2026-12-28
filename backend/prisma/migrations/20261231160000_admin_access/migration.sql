-- Per-admin module access (None / View / Edit) on top of the role template.
ALTER TABLE `admin_users` ADD COLUMN `access` JSON NULL;
