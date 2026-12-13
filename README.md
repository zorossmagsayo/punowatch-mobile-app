# PunoWatch Setup

PunoWatch uses a PHP/MySQL API and an Expo app. These instructions describe a local Windows setup with XAMPP.

## 1. Clone and start XAMPP

In Command Prompt, clone the project into XAMPP's `htdocs` folder:

```bat
cd C:\xampp\htdocs
git clone https://github.com/zorossmagsayo/punowatch-mobile-app.git
```

Open the XAMPP Control Panel and start **Apache** and **MySQL**.

## 2. Create and import the database

1. Open http://localhost/phpmyadmin.
2. Create a database named `it304_local` using the `utf8mb4` character set/collation.
3. Select `it304_local`, open **Import**, choose the repository's root `database.sql`, and import it.

`database.sql` drops and recreates the app tables each time it is imported, so importing it again resets the app data.

## 3. Configure the PHP API

Copy `api/config.local.example.php` to `api/config.local.php`. The example uses the default XAMPP MySQL settings; change the host, database, username, or password if your MySQL setup differs:

```php
<?php
return [
    'db_host' => '127.0.0.1',
    'db_name' => 'it304_local',
    'db_user' => 'root',
    'db_pass' => '',
];
```

Check the API and database connection at http://localhost/punowatch-mobile-app/api/health.php. A healthy response includes `"api":"ok"` and `"db":"ok"`.

## 4. Configure the API address for the phone

The web app already uses `http://localhost/punowatch-mobile-app/api` in `frontend/src/api.ts`. For Expo Go on a phone, the app needs your computer's LAN IPv4 address because `localhost` on the phone points to the phone itself.

1. Find your computer's Wi-Fi IPv4 address by running `ipconfig` in Command Prompt.
2. Create `frontend/.env` (or edit it if it already exists) with the API URL, substituting that address:

   ```env
   EXPO_PUBLIC_API_URL=http://YOUR-PC-IP/punowatch-mobile-app/api
   ```

   For example: `EXPO_PUBLIC_API_URL=http://192.168.1.25/punowatch-mobile-app/api`.
3. Do not edit `api/_db.php` for the phone address. Keep Apache and MySQL running, and connect the phone and computer to the same Wi-Fi network.

## 5. Install and run the Expo app

Open a terminal in the project and run:

```powershell
cd C:\xampp\htdocs\punowatch-mobile-app\frontend
npm install
npx expo start -c
```

- **Web:** press `w` in the Expo terminal. The web app calls the API at `http://localhost/punowatch-mobile-app/api`.
- **Phone:** scan the Expo Go QR code while the phone and computer are on the same Wi-Fi network. If the API address changes, update `frontend/.env` and restart Expo.
