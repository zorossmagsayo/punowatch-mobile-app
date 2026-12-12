# PunoWatch

## Start the project with XAMPP

### 1. Install the tools

Install [Git](https://git-scm.com/), [XAMPP](https://www.apachefriends.org/), and [Node.js](https://nodejs.org/).

### 2. Clone the project

Open PowerShell and run these commands. Replace `<repository-url>` with the project's Git URL:

```powershell
cd C:\xampp\htdocs
git clone <repository-url> punowatch-mobile-app
cd punowatch-mobile-app
```

### 3. Start XAMPP

Open the XAMPP Control Panel and start **Apache** and **MySQL**.

### 4. Set up the database

1. Open [phpMyAdmin](http://localhost/phpmyadmin).
2. Create a database named `it304_local`.
3. Select it, click **Import**, choose `database.sql` from the project folder, and click **Go**.

### 5. Set up the API

In PowerShell, from the project folder, run:

```powershell
Copy-Item api\config.local.example.php api\config.local.php
```

The example settings work with the default XAMPP MySQL login. Check the connection at [http://localhost/punowatch-mobile-app/api/health.php](http://localhost/punowatch-mobile-app/api/health.php). It should show `"db":"ok"`.

### 6. Start the app

```powershell
cd frontend
npm install
npm start
```

Press **w** to open the app in your browser.

To use Expo Go on a phone, set `EXPO_PUBLIC_API_URL` in `frontend\.env` to your computer's IPv4 address:

```env
EXPO_PUBLIC_API_URL=http://YOUR-IP/punowatch-mobile-app/api
```

Keep your phone and computer on the same Wi-Fi, then restart Expo.

## Demo logins

| Role | Username | Password |
| --- | --- | --- |
| Environment Officer | `officer1` | `officer@123` |
| Volunteer | `volunteer1` | `volunteer@123` |
