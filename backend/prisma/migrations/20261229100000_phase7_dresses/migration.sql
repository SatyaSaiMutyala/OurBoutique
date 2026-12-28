-- AlterTable
ALTER TABLE `payments` ADD COLUMN `dressOrderId` VARCHAR(12) NULL,
    MODIFY `part` ENUM('advance', 'balance', 'deposit', 'dress') NOT NULL;

-- AlterTable
ALTER TABLE `wallet_entries` ADD COLUMN `dressOrderId` VARCHAR(12) NULL;

-- CreateTable
CREATE TABLE `dresses` (
    `id` VARCHAR(60) NOT NULL,
    `boutiqueId` VARCHAR(40) NOT NULL,
    `name` VARCHAR(60) NOT NULL,
    `categoryId` VARCHAR(30) NOT NULL,
    `vendorPrice` INTEGER NOT NULL,
    `mrp` INTEGER NOT NULL,
    `sizes` JSON NOT NULL,
    `stock` INTEGER NOT NULL DEFAULT 0,
    `fabric` VARCHAR(60) NOT NULL DEFAULT '',
    `description` VARCHAR(1000) NOT NULL DEFAULT '',
    `photos` JSON NOT NULL,
    `live` BOOLEAN NOT NULL DEFAULT true,
    `approval` ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'approved',
    `rejectReason` VARCHAR(300) NULL,
    `rating` DOUBLE NOT NULL DEFAULT 0,
    `reviewsCount` INTEGER NOT NULL DEFAULT 0,
    `sold` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `dresses_boutiqueId_createdAt_idx`(`boutiqueId`, `createdAt`),
    INDEX `dresses_categoryId_idx`(`categoryId`),
    INDEX `dresses_approval_live_idx`(`approval`, `live`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `dress_orders` (
    `id` VARCHAR(12) NOT NULL,
    `number` INTEGER NOT NULL,
    `customerId` VARCHAR(191) NOT NULL,
    `status` ENUM('unpaid', 'placed', 'packed', 'shipped', 'delivered', 'cancelled') NOT NULL DEFAULT 'unpaid',
    `total` INTEGER NOT NULL,
    `mrpTotal` INTEGER NOT NULL,
    `commission` INTEGER NOT NULL,
    `earning` INTEGER NOT NULL,
    `address` VARCHAR(300) NOT NULL,
    `area` VARCHAR(80) NOT NULL,
    `paidWith` VARCHAR(40) NULL,
    `agentId` VARCHAR(191) NULL,
    `placedAt` DATETIME(3) NULL,
    `packedAt` DATETIME(3) NULL,
    `shippedAt` DATETIME(3) NULL,
    `deliveredAt` DATETIME(3) NULL,
    `cancelledAt` DATETIME(3) NULL,
    `cancelReason` VARCHAR(300) NULL,
    `cancelledBy` VARCHAR(20) NULL,
    `refunded` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `dress_orders_number_key`(`number`),
    INDEX `dress_orders_customerId_createdAt_idx`(`customerId`, `createdAt`),
    INDEX `dress_orders_status_createdAt_idx`(`status`, `createdAt`),
    INDEX `dress_orders_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `dress_order_lines` (
    `id` VARCHAR(191) NOT NULL,
    `orderId` VARCHAR(12) NOT NULL,
    `dressId` VARCHAR(60) NULL,
    `boutiqueId` VARCHAR(40) NOT NULL,
    `name` VARCHAR(60) NOT NULL,
    `photo` VARCHAR(500) NULL,
    `size` VARCHAR(4) NOT NULL,
    `qty` INTEGER NOT NULL,
    `price` INTEGER NOT NULL,
    `vendorPrice` INTEGER NOT NULL,
    `packedAt` DATETIME(3) NULL,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,

    INDEX `dress_order_lines_orderId_idx`(`orderId`),
    INDEX `dress_order_lines_boutiqueId_orderId_idx`(`boutiqueId`, `orderId`),
    INDEX `dress_order_lines_dressId_idx`(`dressId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `payments_dressOrderId_idx` ON `payments`(`dressOrderId`);

-- CreateIndex
CREATE UNIQUE INDEX `wallet_entries_dressOrderId_boutiqueId_key` ON `wallet_entries`(`dressOrderId`, `boutiqueId`);

-- AddForeignKey
ALTER TABLE `payments` ADD CONSTRAINT `payments_dressOrderId_fkey` FOREIGN KEY (`dressOrderId`) REFERENCES `dress_orders`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `wallet_entries` ADD CONSTRAINT `wallet_entries_dressOrderId_fkey` FOREIGN KEY (`dressOrderId`) REFERENCES `dress_orders`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `dresses` ADD CONSTRAINT `dresses_boutiqueId_fkey` FOREIGN KEY (`boutiqueId`) REFERENCES `boutiques`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `dress_orders` ADD CONSTRAINT `dress_orders_customerId_fkey` FOREIGN KEY (`customerId`) REFERENCES `customers`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `dress_orders` ADD CONSTRAINT `dress_orders_agentId_fkey` FOREIGN KEY (`agentId`) REFERENCES `delivery_agents`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `dress_order_lines` ADD CONSTRAINT `dress_order_lines_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `dress_orders`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `dress_order_lines` ADD CONSTRAINT `dress_order_lines_dressId_fkey` FOREIGN KEY (`dressId`) REFERENCES `dresses`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `dress_order_lines` ADD CONSTRAINT `dress_order_lines_boutiqueId_fkey` FOREIGN KEY (`boutiqueId`) REFERENCES `boutiques`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

