-- Google Maps key for the live trip map, route line and address search (admin → Settings).
-- Empty until the admin pastes one; the apps then show the map without a route line.
ALTER TABLE `platform_settings` ADD COLUMN `mapsKey` VARCHAR(200) NOT NULL DEFAULT '';
