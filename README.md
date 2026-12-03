# THEJAMES NETWORK — educational banking simulator

## Requirements
- XAMPP with Apache and MySQL
- PHP 8+ recommended
- MySQL/MariaDB

## Install
1. Extract `thejames_network` into `C:\xampp\htdocs\`.
2. Start Apache and MySQL in XAMPP.
3. Open `http://localhost/phpmyadmin`.
4. Import `database/thejames_network.sql` using the Import tab.
5. Check `backend/config/db.php` and update the DB username/password if yours differ.
6. Visit `http://localhost/thejames_network/`.

## Included
- Customer registration, login and logout
- Customer dashboard and account number
- Simulated deposits and withdrawals
- Transaction history
- Profile page
- Settings page
- Admin overview placeholder
- Persistent light/dark theme preference
- Dashboard quick-service cards for future transfer, airtime and bill-payment modules

## Important
This is a learning/demo wallet. Deposits add simulated demo funds only. It does not connect to banks, payment processors, or real money. Do not use real customer funds or personal financial data. A production financial service needs a licensed payment provider, regulatory/legal review, professional security assessment, and operational controls.

## First test
Register a test account, sign in, and use the Deposit page to add demo funds. Then test a withdrawal and inspect Transactions.


## Update: appearance and dashboard
- Use the Light/Dark button in the top navigation to change the theme.
- The selected theme is saved in the browser and remains selected across pages.
- The dashboard includes quick-service previews. Transfers, airtime and bill payments are not connected to a provider and do not process payments.

## Real-money launch boundary
This code remains a local educational wallet simulator. Do not use it to accept deposits, store customer funds, initiate withdrawals, or collect live payment credentials. A real service requires a qualified legal/regulatory assessment, an appropriately licensed financial partner, provider-approved integration, independent security testing, fraud/AML controls, privacy controls, operational support and incident response. Never put provider secret keys in browser JavaScript or commit them to source control.


## Phase 3 — Profile pictures and account records
- Customers can upload a JPG, PNG, or WEBP profile picture (maximum 2 MB).
- The image is checked on the server, stored under `uploads/profile/`, and its path is saved in MySQL.
- Existing profile pictures are replaced when a new one is uploaded.
- Run `database/phase3_profile_photo_migration.sql` once in phpMyAdmin to add the `profile_photo` column. Do not re-import the original database SQL.

## Important: database-backed does not mean live banking
Customer registrations, profile details, account records, and the sandbox ledger are stored persistently in MySQL. Deposits and withdrawals remain test/sandbox entries and do not move real money. This package is not a live financial institution or a production payment system. A real-money service requires a properly licensed financial institution/payment partner, legal and regulatory approval, provider-authorized integrations, security and fraud controls, independent testing, privacy controls, and operational support. Do not collect customer deposits or advertise real-money banking from this project.
