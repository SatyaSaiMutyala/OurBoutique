-- CreateTable
CREATE TABLE `boutiques` (
    `id` VARCHAR(40) NOT NULL,
    `partnerId` VARCHAR(191) NOT NULL,
    `code` VARCHAR(12) NOT NULL,
    `name` VARCHAR(80) NOT NULL,
    `ownerName` VARCHAR(80) NOT NULL,
    `email` VARCHAR(120) NULL,
    `tagline` VARCHAR(80) NULL,
    `about` VARCHAR(1000) NULL,
    `address` VARCHAR(200) NOT NULL,
    `area` VARCHAR(80) NOT NULL,
    `city` VARCHAR(60) NOT NULL DEFAULT 'Hyderabad',
    `pincode` CHAR(6) NULL,
    `latitude` DOUBLE NULL,
    `longitude` DOUBLE NULL,
    `since` INTEGER NULL,
    `opensAt` VARCHAR(8) NOT NULL DEFAULT '10:00 AM',
    `closesAt` VARCHAR(8) NOT NULL DEFAULT '8:00 PM',
    `closedOn` JSON NOT NULL,
    `tags` JSON NOT NULL,
    `image` VARCHAR(500) NULL,
    `ownerAvatar` VARCHAR(500) NULL,
    `fastrack` BOOLEAN NOT NULL DEFAULT false,
    `sameDayVisit` BOOLEAN NOT NULL DEFAULT true,
    `online` BOOLEAN NOT NULL DEFAULT false,
    `deliveryDaysMin` INTEGER NOT NULL DEFAULT 3,
    `deliveryDaysMax` INTEGER NOT NULL DEFAULT 4,
    `offer` VARCHAR(40) NULL,
    `rating` DOUBLE NOT NULL DEFAULT 0,
    `reviewsCount` INTEGER NOT NULL DEFAULT 0,
    `ordersDone` INTEGER NOT NULL DEFAULT 0,
    `onTimePct` INTEGER NULL,
    `dressCommissionPct` INTEGER NULL,
    `bookingsDone` INTEGER NOT NULL DEFAULT 0,
    `freeBookingsLeft` INTEGER NOT NULL DEFAULT 0,
    `depositAmount` INTEGER NOT NULL DEFAULT 0,
    `depositStatus` ENUM('notDue', 'due', 'paid', 'waived', 'refunded') NOT NULL DEFAULT 'notDue',
    `depositPaidOn` DATETIME(3) NULL,
    `depositMethod` ENUM('cash', 'bank', 'upi', 'razorpay', 'wallet') NULL,
    `depositNote` VARCHAR(200) NULL,
    `rejectReason` VARCHAR(300) NULL,
    `approvedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `boutiques_partnerId_key`(`partnerId`),
    UNIQUE INDEX `boutiques_code_key`(`code`),
    INDEX `boutiques_area_idx`(`area`),
    INDEX `boutiques_depositStatus_idx`(`depositStatus`),
    INDEX `boutiques_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `boutique_prices` (
    `boutiqueId` VARCHAR(40) NOT NULL,
    `itemId` VARCHAR(60) NOT NULL,
    `price` INTEGER NOT NULL,
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`boutiqueId`, `itemId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `boutique_design_charges` (
    `boutiqueId` VARCHAR(40) NOT NULL,
    `serviceId` VARCHAR(60) NOT NULL,
    `levelKey` VARCHAR(60) NOT NULL,
    `amount` INTEGER NOT NULL,
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`boutiqueId`, `serviceId`, `levelKey`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `boutique_photos` (
    `id` VARCHAR(191) NOT NULL,
    `boutiqueId` VARCHAR(40) NOT NULL,
    `url` VARCHAR(500) NOT NULL,
    `uploadId` VARCHAR(191) NULL,
    `caption` VARCHAR(120) NOT NULL DEFAULT '',
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `boutique_photos_uploadId_key`(`uploadId`),
    INDEX `boutique_photos_boutiqueId_sortOrder_idx`(`boutiqueId`, `sortOrder`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Hearts saved before boutiques existed (Phase 2 sample data) point at nothing yet: the seed adds them back.
DELETE FROM `saved_boutiques`;

-- AddForeignKey
ALTER TABLE `saved_boutiques` ADD CONSTRAINT `saved_boutiques_boutiqueId_fkey` FOREIGN KEY (`boutiqueId`) REFERENCES `boutiques`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `boutiques` ADD CONSTRAINT `boutiques_partnerId_fkey` FOREIGN KEY (`partnerId`) REFERENCES `partner_accounts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `boutique_prices` ADD CONSTRAINT `boutique_prices_boutiqueId_fkey` FOREIGN KEY (`boutiqueId`) REFERENCES `boutiques`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `boutique_design_charges` ADD CONSTRAINT `boutique_design_charges_boutiqueId_fkey` FOREIGN KEY (`boutiqueId`) REFERENCES `boutiques`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `boutique_photos` ADD CONSTRAINT `boutique_photos_boutiqueId_fkey` FOREIGN KEY (`boutiqueId`) REFERENCES `boutiques`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

