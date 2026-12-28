-- Live trips: map pins on addresses and orders, and the boutique's trips to the customer.
-- AlterTable
ALTER TABLE `customer_addresses` ADD COLUMN `latitude` DOUBLE NULL,
    ADD COLUMN `longitude` DOUBLE NULL;

-- AlterTable
ALTER TABLE `orders` ADD COLUMN `visitLat` DOUBLE NULL,
    ADD COLUMN `visitLng` DOUBLE NULL;

-- CreateTable
CREATE TABLE `order_trips` (
    `id` VARCHAR(191) NOT NULL,
    `orderId` VARCHAR(12) NOT NULL,
    `kind` ENUM('visit', 'delivery') NOT NULL,
    `startedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `reachedAt` DATETIME(3) NULL,
    `endedAt` DATETIME(3) NULL,
    `endReason` VARCHAR(20) NULL,
    `lastLat` DOUBLE NULL,
    `lastLng` DOUBLE NULL,
    `lastAccuracy` DOUBLE NULL,
    `lastAt` DATETIME(3) NULL,

    INDEX `order_trips_orderId_endedAt_idx`(`orderId`, `endedAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `order_trips` ADD CONSTRAINT `order_trips_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `orders`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

