-- Run this once in phpMyAdmin after selecting the thejames_network database.
ALTER TABLE users ADD COLUMN profile_photo VARCHAR(255) NULL AFTER phone;
