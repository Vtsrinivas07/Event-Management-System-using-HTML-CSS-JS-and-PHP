-- Echo Events Database Schema (MySQL / MariaDB)
-- Import via phpMyAdmin or: mysql -u root < database/schema.sql

CREATE DATABASE IF NOT EXISTS `echo-events`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `echo-events`;

CREATE TABLE IF NOT EXISTS `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(120) NOT NULL DEFAULT '',
  `email` VARCHAR(190) NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `bookings` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `booking_ref` VARCHAR(32) NOT NULL,
  `user_id` INT UNSIGNED NULL,
  `customer_name` VARCHAR(120) NOT NULL,
  `customer_email` VARCHAR(190) NOT NULL,
  `customer_phone` VARCHAR(30) NOT NULL,
  `city` VARCHAR(80) NOT NULL DEFAULT 'Bengaluru',
  `event_type` VARCHAR(80) NOT NULL,
  `starting_date` DATE NOT NULL,
  `ending_date` DATE NOT NULL,
  `guest_range` VARCHAR(40) NOT NULL,
  `package_tier` VARCHAR(40) NOT NULL,
  `base_amount_inr` INT UNSIGNED NOT NULL,
  `days_count` INT UNSIGNED NOT NULL DEFAULT 1,
  `extra_days_amount_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `guest_addon_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `gst_amount_inr` INT UNSIGNED NOT NULL DEFAULT 0,
  `total_amount_inr` INT UNSIGNED NOT NULL,
  `notes` TEXT NULL,
  `status` ENUM('Confirmed', 'Cancelled') NOT NULL DEFAULT 'Confirmed',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_bookings_ref` (`booking_ref`),
  KEY `idx_bookings_user` (`user_id`),
  KEY `idx_bookings_email` (`customer_email`),
  CONSTRAINT `fk_bookings_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `messages` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(190) NOT NULL,
  `phone` VARCHAR(30) NOT NULL,
  `subject` VARCHAR(200) NOT NULL,
  `message` TEXT NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
