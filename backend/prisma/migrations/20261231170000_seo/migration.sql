-- SEO management (admin → SEO): the website's titles, descriptions, Google tools and redirects,
-- and each boutique's and dress's own Google text.
ALTER TABLE `boutiques` ADD COLUMN `seoTitle` VARCHAR(70) NULL,
    ADD COLUMN `seoDescription` VARCHAR(300) NULL,
    ADD COLUMN `seoNoindex` BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE `dresses` ADD COLUMN `seoTitle` VARCHAR(70) NULL,
    ADD COLUMN `seoDescription` VARCHAR(300) NULL,
    ADD COLUMN `seoNoindex` BOOLEAN NOT NULL DEFAULT false;

CREATE TABLE `seo_settings` (
    `id` VARCHAR(10) NOT NULL DEFAULT 'site',
    `siteName` VARCHAR(60) NOT NULL,
    `titleSeparator` VARCHAR(5) NOT NULL DEFAULT ' · ',
    `defaultDescription` VARCHAR(300) NOT NULL,
    `shareImage` VARCHAR(500) NOT NULL DEFAULT '',
    `siteUrl` VARCHAR(200) NOT NULL DEFAULT '',
    `allowIndexing` BOOLEAN NOT NULL DEFAULT true,
    `googleVerification` VARCHAR(100) NOT NULL DEFAULT '',
    `bingVerification` VARCHAR(100) NOT NULL DEFAULT '',
    `analyticsId` VARCHAR(20) NOT NULL DEFAULT '',
    `robotsExtra` VARCHAR(2000) NOT NULL DEFAULT '',
    `pages` JSON NOT NULL,
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `seo_redirects` (
    `id` VARCHAR(191) NOT NULL,
    `fromPath` VARCHAR(300) NOT NULL,
    `toPath` VARCHAR(500) NOT NULL,
    `permanent` BOOLEAN NOT NULL DEFAULT true,
    `hits` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `seo_redirects_fromPath_key`(`fromPath`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
