-- Our own delivery partners are off by default: the boutique makes every trip itself.
ALTER TABLE `platform_settings` ADD COLUMN `deliveryPartners` BOOLEAN NOT NULL DEFAULT false;
