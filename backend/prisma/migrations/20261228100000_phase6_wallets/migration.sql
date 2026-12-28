-- AlterTable
ALTER TABLE `boutiques` ADD COLUMN `bankAccount` VARCHAR(18) NULL,
    ADD COLUMN `bankHolder` VARCHAR(80) NULL,
    ADD COLUMN `bankIfsc` CHAR(11) NULL,
    ADD COLUMN `bankName` VARCHAR(80) NULL,
    ADD COLUMN `walletBalance` INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE `wallet_entries` (
    `id` VARCHAR(191) NOT NULL,
    `boutiqueId` VARCHAR(40) NOT NULL,
    `kind` ENUM('earning', 'withdrawal', 'withdrawalReturned', 'deposit', 'adjustment') NOT NULL,
    `amount` INTEGER NOT NULL,
    `balanceAfter` INTEGER NOT NULL,
    `orderId` VARCHAR(12) NULL,
    `withdrawalId` VARCHAR(12) NULL,
    `note` VARCHAR(200) NULL,
    `byAdminId` VARCHAR(40) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `wallet_entries_orderId_key`(`orderId`),
    INDEX `wallet_entries_boutiqueId_createdAt_idx`(`boutiqueId`, `createdAt`),
    INDEX `wallet_entries_kind_createdAt_idx`(`kind`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `withdrawals` (
    `id` VARCHAR(12) NOT NULL,
    `number` INTEGER NOT NULL,
    `boutiqueId` VARCHAR(40) NOT NULL,
    `amount` INTEGER NOT NULL,
    `status` ENUM('requested', 'paid', 'rejected') NOT NULL DEFAULT 'requested',
    `bankHolder` VARCHAR(80) NOT NULL,
    `bankName` VARCHAR(80) NOT NULL,
    `bankAccount` VARCHAR(18) NOT NULL,
    `bankIfsc` CHAR(11) NOT NULL,
    `reference` VARCHAR(40) NULL,
    `rejectReason` VARCHAR(300) NULL,
    `byAdminId` VARCHAR(40) NULL,
    `requestedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `settledAt` DATETIME(3) NULL,
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `withdrawals_number_key`(`number`),
    INDEX `withdrawals_boutiqueId_requestedAt_idx`(`boutiqueId`, `requestedAt`),
    INDEX `withdrawals_status_requestedAt_idx`(`status`, `requestedAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `wallet_entries` ADD CONSTRAINT `wallet_entries_boutiqueId_fkey` FOREIGN KEY (`boutiqueId`) REFERENCES `boutiques`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `wallet_entries` ADD CONSTRAINT `wallet_entries_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `orders`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `wallet_entries` ADD CONSTRAINT `wallet_entries_withdrawalId_fkey` FOREIGN KEY (`withdrawalId`) REFERENCES `withdrawals`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `withdrawals` ADD CONSTRAINT `withdrawals_boutiqueId_fkey` FOREIGN KEY (`boutiqueId`) REFERENCES `boutiques`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

