-- CreateTable
CREATE TABLE `payments` (
    `id` VARCHAR(191) NOT NULL,
    `orderId` VARCHAR(12) NOT NULL,
    `part` ENUM('advance', 'balance') NOT NULL,
    `amount` INTEGER NOT NULL,
    `gateway` ENUM('razorpay', 'test', 'cash', 'manual') NOT NULL,
    `status` ENUM('created', 'paid', 'failed') NOT NULL DEFAULT 'created',
    `gatewayOrderId` VARCHAR(60) NULL,
    `gatewayPaymentId` VARCHAR(60) NULL,
    `method` VARCHAR(40) NULL,
    `failureReason` VARCHAR(300) NULL,
    `refunded` INTEGER NOT NULL DEFAULT 0,
    `recordedBy` VARCHAR(40) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `paidAt` DATETIME(3) NULL,
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `payments_gatewayOrderId_key`(`gatewayOrderId`),
    UNIQUE INDEX `payments_gatewayPaymentId_key`(`gatewayPaymentId`),
    INDEX `payments_orderId_part_idx`(`orderId`, `part`),
    INDEX `payments_status_createdAt_idx`(`status`, `createdAt`),
    INDEX `payments_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `refunds` (
    `id` VARCHAR(191) NOT NULL,
    `paymentId` VARCHAR(191) NOT NULL,
    `orderId` VARCHAR(12) NOT NULL,
    `amount` INTEGER NOT NULL,
    `status` ENUM('pending', 'processed', 'failed') NOT NULL DEFAULT 'pending',
    `gatewayRefundId` VARCHAR(60) NULL,
    `reason` VARCHAR(300) NOT NULL,
    `failureReason` VARCHAR(300) NULL,
    `byAdminId` VARCHAR(40) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `processedAt` DATETIME(3) NULL,
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `refunds_gatewayRefundId_key`(`gatewayRefundId`),
    INDEX `refunds_paymentId_idx`(`paymentId`),
    INDEX `refunds_orderId_idx`(`orderId`),
    INDEX `refunds_status_createdAt_idx`(`status`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `payments` ADD CONSTRAINT `payments_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `orders`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `refunds` ADD CONSTRAINT `refunds_paymentId_fkey` FOREIGN KEY (`paymentId`) REFERENCES `payments`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `refunds` ADD CONSTRAINT `refunds_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `orders`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

