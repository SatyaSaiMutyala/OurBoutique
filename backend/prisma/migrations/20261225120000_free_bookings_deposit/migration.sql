-- A new boutique's free bookings and the security deposit after them (admin → Settings → New boutiques).
ALTER TABLE `platform_settings`
    ADD COLUMN `freeBookings` INTEGER NOT NULL DEFAULT 3,
    ADD COLUMN `commissionOnFreeBookings` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `securityDeposit` INTEGER NOT NULL DEFAULT 2000;
