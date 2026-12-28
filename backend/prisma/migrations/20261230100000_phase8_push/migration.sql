-- AlterTable
ALTER TABLE `customers` ADD COLUMN `pushOn` BOOLEAN NOT NULL DEFAULT true;

-- CreateTable
CREATE TABLE `broadcasts` (
    `id` VARCHAR(191) NOT NULL,
    `audience` ENUM('customers', 'boutiques', 'everyone') NOT NULL,
    `title` VARCHAR(60) NOT NULL,
    `body` VARCHAR(200) NOT NULL,
    `reach` INTEGER NOT NULL,
    `sentById` VARCHAR(32) NOT NULL,
    `sentByName` VARCHAR(80) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `broadcasts_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

