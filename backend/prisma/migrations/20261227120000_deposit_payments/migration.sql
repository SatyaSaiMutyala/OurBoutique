-- AlterTable
ALTER TABLE `payments` ADD COLUMN `boutiqueId` VARCHAR(40) NULL,
    MODIFY `orderId` VARCHAR(12) NULL,
    MODIFY `part` ENUM('advance', 'balance', 'deposit') NOT NULL;

-- AlterTable
ALTER TABLE `refunds` MODIFY `orderId` VARCHAR(12) NULL;

-- CreateIndex
CREATE INDEX `payments_boutiqueId_part_idx` ON `payments`(`boutiqueId`, `part`);

-- AddForeignKey
ALTER TABLE `payments` ADD CONSTRAINT `payments_boutiqueId_fkey` FOREIGN KEY (`boutiqueId`) REFERENCES `boutiques`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

