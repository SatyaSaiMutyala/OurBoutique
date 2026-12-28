-- CreateTable
CREATE TABLE `orders` (
    `id` VARCHAR(12) NOT NULL,
    `number` INTEGER NOT NULL,
    `customerId` VARCHAR(191) NOT NULL,
    `boutiqueId` VARCHAR(40) NOT NULL,
    `status` ENUM('request', 'accepted', 'awaitingPayment', 'fabricCollected', 'cutting', 'stitching', 'qualityCheck', 'ready', 'outForDelivery', 'delivered', 'rejected', 'cancelled') NOT NULL DEFAULT 'request',
    `fastrack` BOOLEAN NOT NULL DEFAULT false,
    `couponCode` VARCHAR(24) NULL,
    `couponDiscount` INTEGER NOT NULL DEFAULT 0,
    `visitDate` CHAR(10) NOT NULL,
    `visitTime` VARCHAR(8) NOT NULL,
    `visitAddress` VARCHAR(300) NOT NULL,
    `visitArea` VARCHAR(80) NULL,
    `referencePhoto` VARCHAR(500) NULL,
    `notes` VARCHAR(500) NULL,
    `stitching` INTEGER NOT NULL,
    `homeVisit` INTEGER NOT NULL,
    `fastrackFee` INTEGER NOT NULL,
    `visitWaiver` INTEGER NOT NULL,
    `customerTotal` INTEGER NOT NULL,
    `advance` INTEGER NOT NULL,
    `balance` INTEGER NOT NULL,
    `billFinal` BOOLEAN NOT NULL DEFAULT false,
    `bookingNo` INTEGER NULL,
    `commissionPct` INTEGER NOT NULL,
    `commission` INTEGER NOT NULL,
    `partnerEarning` INTEGER NOT NULL,
    `measurements` JSON NULL,
    `fabricNote` VARCHAR(300) NULL,
    `advancePaidAt` DATETIME(3) NULL,
    `advanceMethod` VARCHAR(40) NULL,
    `balanceMethod` ENUM('online', 'cash') NULL,
    `balancePaidAt` DATETIME(3) NULL,
    `handoverBy` ENUM('self', 'agent') NULL,
    `deliveryAgentId` VARCHAR(191) NULL,
    `handoverAt` DATETIME(3) NULL,
    `deliveredAt` DATETIME(3) NULL,
    `rating` INTEGER NULL,
    `review` VARCHAR(1000) NULL,
    `cancelReason` VARCHAR(300) NULL,
    `cancelledBy` ENUM('customer', 'partner', 'admin', 'system') NULL,
    `refunded` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `orders_number_key`(`number`),
    INDEX `orders_customerId_createdAt_idx`(`customerId`, `createdAt`),
    INDEX `orders_boutiqueId_status_idx`(`boutiqueId`, `status`),
    INDEX `orders_status_idx`(`status`),
    INDEX `orders_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `order_items` (
    `id` VARCHAR(191) NOT NULL,
    `orderId` VARCHAR(12) NOT NULL,
    `itemId` VARCHAR(60) NOT NULL,
    `serviceId` VARCHAR(60) NOT NULL,
    `name` VARCHAR(80) NOT NULL,
    `person` VARCHAR(40) NOT NULL,
    `designLevelId` VARCHAR(60) NOT NULL,
    `designName` VARCHAR(80) NOT NULL,
    `designKind` ENUM('included', 'extra', 'quote') NOT NULL,
    `itemPrice` INTEGER NOT NULL,
    `designCharge` INTEGER NOT NULL,
    `awaitingQuote` BOOLEAN NOT NULL DEFAULT false,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,

    INDEX `order_items_orderId_idx`(`orderId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `order_events` (
    `id` VARCHAR(191) NOT NULL,
    `orderId` VARCHAR(12) NOT NULL,
    `status` ENUM('request', 'accepted', 'awaitingPayment', 'fabricCollected', 'cutting', 'stitching', 'qualityCheck', 'ready', 'outForDelivery', 'delivered', 'rejected', 'cancelled') NOT NULL,
    `by` ENUM('customer', 'partner', 'admin', 'system') NOT NULL,
    `actorId` VARCHAR(40) NULL,
    `note` VARCHAR(300) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `order_events_orderId_createdAt_idx`(`orderId`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `delivery_agents` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(80) NOT NULL,
    `phone` VARCHAR(16) NOT NULL,
    `area` VARCHAR(80) NOT NULL,
    `vehicle` VARCHAR(60) NOT NULL,
    `active` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `delivery_agents_phone_key`(`phone`),
    INDEX `delivery_agents_active_idx`(`active`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `orders` ADD CONSTRAINT `orders_customerId_fkey` FOREIGN KEY (`customerId`) REFERENCES `customers`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `orders` ADD CONSTRAINT `orders_boutiqueId_fkey` FOREIGN KEY (`boutiqueId`) REFERENCES `boutiques`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `orders` ADD CONSTRAINT `orders_deliveryAgentId_fkey` FOREIGN KEY (`deliveryAgentId`) REFERENCES `delivery_agents`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `order_items` ADD CONSTRAINT `order_items_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `orders`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `order_events` ADD CONSTRAINT `order_events_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `orders`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

