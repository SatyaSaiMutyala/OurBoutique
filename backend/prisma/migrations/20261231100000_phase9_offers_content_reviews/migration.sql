-- AlterTable
ALTER TABLE `customers` ADD COLUMN `rewardsBalance` INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE `orders` ADD COLUMN `referrerId` VARCHAR(32) NULL,
    ADD COLUMN `reviewHidden` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `reviewedAt` DATETIME(3) NULL,
    ADD COLUMN `rewardsUsed` INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE `coupons` (
    `code` VARCHAR(15) NOT NULL,
    `title` VARCHAR(40) NOT NULL,
    `description` VARCHAR(120) NOT NULL DEFAULT '',
    `flat` INTEGER NULL,
    `percent` INTEGER NULL,
    `maxOff` INTEGER NULL,
    `minOrder` INTEGER NULL,
    `firstOrderOnly` BOOLEAN NOT NULL DEFAULT false,
    `validTill` CHAR(10) NULL,
    `active` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `coupons_active_idx`(`active`),
    PRIMARY KEY (`code`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `scratch_cards` (
    `id` VARCHAR(191) NOT NULL,
    `customerId` VARCHAR(191) NOT NULL,
    `orderId` VARCHAR(12) NOT NULL,
    `amount` INTEGER NOT NULL,
    `scratchedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `scratch_cards_orderId_key`(`orderId`),
    INDEX `scratch_cards_customerId_createdAt_idx`(`customerId`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `reward_entries` (
    `id` VARCHAR(191) NOT NULL,
    `customerId` VARCHAR(191) NOT NULL,
    `kind` ENUM('scratch', 'referral', 'used', 'returned', 'adjustment') NOT NULL,
    `amount` INTEGER NOT NULL,
    `balanceAfter` INTEGER NOT NULL,
    `orderId` VARCHAR(12) NULL,
    `note` VARCHAR(200) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `reward_entries_customerId_createdAt_idx`(`customerId`, `createdAt`),
    INDEX `reward_entries_orderId_idx`(`orderId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `app_content` (
    `section` VARCHAR(32) NOT NULL,
    `value` JSON NOT NULL,
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`section`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `orders_couponCode_idx` ON `orders`(`couponCode`);

-- CreateIndex
CREATE INDEX `orders_referrerId_idx` ON `orders`(`referrerId`);

-- CreateIndex
CREATE INDEX `orders_boutiqueId_reviewedAt_idx` ON `orders`(`boutiqueId`, `reviewedAt`);

-- CreateIndex
CREATE INDEX `orders_reviewedAt_idx` ON `orders`(`reviewedAt`);

-- AddForeignKey
ALTER TABLE `scratch_cards` ADD CONSTRAINT `scratch_cards_customerId_fkey` FOREIGN KEY (`customerId`) REFERENCES `customers`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `reward_entries` ADD CONSTRAINT `reward_entries_customerId_fkey` FOREIGN KEY (`customerId`) REFERENCES `customers`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;


-- Ratings given before Phase 9 become reviews dated at delivery.
UPDATE `orders` SET `reviewedAt` = COALESCE(`deliveredAt`, `updatedAt`) WHERE `rating` IS NOT NULL AND `reviewedAt` IS NULL;
