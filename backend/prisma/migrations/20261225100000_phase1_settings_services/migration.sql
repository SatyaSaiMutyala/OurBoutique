-- CreateTable
CREATE TABLE `platform_settings` (
    `id` VARCHAR(20) NOT NULL DEFAULT 'platform',
    `commissionPct` INTEGER NOT NULL,
    `advancePct` INTEGER NOT NULL,
    `homeVisitFee` INTEGER NOT NULL,
    `freeVisitFrom` INTEGER NOT NULL,
    `fastrackFee` INTEGER NOT NULL,
    `designChangeFrom` INTEGER NOT NULL,
    `cashOnDelivery` BOOLEAN NOT NULL,
    `vendorSelfSignup` BOOLEAN NOT NULL,
    `dressApproval` BOOLEAN NOT NULL,
    `withdrawalsPerWeek` INTEGER NOT NULL,
    `defaultDressCommissionPct` INTEGER NOT NULL,
    `serviceRadiusKm` INTEGER NOT NULL,
    `visitSlots` JSON NOT NULL,
    `referralReward` INTEGER NOT NULL,
    `scratchMin` INTEGER NOT NULL,
    `scratchMax` INTEGER NOT NULL,
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `services` (
    `id` VARCHAR(60) NOT NULL,
    `name` VARCHAR(60) NOT NULL,
    `image` VARCHAR(500) NULL,
    `active` BOOLEAN NOT NULL DEFAULT true,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `services_active_sortOrder_idx`(`active`, `sortOrder`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sub_services` (
    `id` VARCHAR(60) NOT NULL,
    `serviceId` VARCHAR(60) NOT NULL,
    `name` VARCHAR(60) NOT NULL,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `sub_services_serviceId_sortOrder_idx`(`serviceId`, `sortOrder`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `design_levels` (
    `id` VARCHAR(191) NOT NULL,
    `serviceId` VARCHAR(60) NOT NULL,
    `key` VARCHAR(60) NOT NULL,
    `name` VARCHAR(60) NOT NULL,
    `description` VARCHAR(160) NOT NULL DEFAULT '',
    `kind` ENUM('included', 'extra', 'quote') NOT NULL,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `design_levels_serviceId_sortOrder_idx`(`serviceId`, `sortOrder`),
    UNIQUE INDEX `design_levels_serviceId_key_key`(`serviceId`, `key`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `sub_services` ADD CONSTRAINT `sub_services_serviceId_fkey` FOREIGN KEY (`serviceId`) REFERENCES `services`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `design_levels` ADD CONSTRAINT `design_levels_serviceId_fkey` FOREIGN KEY (`serviceId`) REFERENCES `services`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

