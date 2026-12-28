-- AlterTable
ALTER TABLE `customers` ADD COLUMN `area` VARCHAR(80) NULL,
    ADD COLUMN `city` VARCHAR(60) NULL,
    ADD COLUMN `referralCode` VARCHAR(16) NULL;

-- CreateTable
CREATE TABLE `customer_addresses` (
    `id` VARCHAR(191) NOT NULL,
    `customerId` VARCHAR(191) NOT NULL,
    `label` ENUM('Home', 'Work', 'Other') NOT NULL DEFAULT 'Home',
    `flat` VARCHAR(80) NULL,
    `line1` VARCHAR(200) NOT NULL,
    `area` VARCHAR(80) NOT NULL,
    `city` VARCHAR(60) NOT NULL,
    `pincode` CHAR(6) NOT NULL,
    `isDefault` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `customer_addresses_customerId_idx`(`customerId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `saved_boutiques` (
    `customerId` VARCHAR(191) NOT NULL,
    `boutiqueId` VARCHAR(40) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `saved_boutiques_customerId_createdAt_idx`(`customerId`, `createdAt`),
    PRIMARY KEY (`customerId`, `boutiqueId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE UNIQUE INDEX `customers_referralCode_key` ON `customers`(`referralCode`);

-- AddForeignKey
ALTER TABLE `customer_addresses` ADD CONSTRAINT `customer_addresses_customerId_fkey` FOREIGN KEY (`customerId`) REFERENCES `customers`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `saved_boutiques` ADD CONSTRAINT `saved_boutiques_customerId_fkey` FOREIGN KEY (`customerId`) REFERENCES `customers`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

