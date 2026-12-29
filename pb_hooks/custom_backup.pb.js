// pb_hooks/custom_backup.pb.js

routerAdd("POST", "/api/custom-auto-backup", (e) => {
    // 1. Check authenticated user (PocketBase v0.23+ RequestEvent API)
    const authRecord = e.auth;
    if (!authRecord) {
        return e.json(401, { message: "Sesi tidak valid atau belum login!" });
    }

    // 2. Build daily backup filename (Format: auto_backup_YYYY-MM-DD.zip)
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    const todayStr = `${year}-${month}-${day}`;
    const backupName = `auto_backup_${todayStr}.zip`;

    try {
        // Call PocketBase internal engine to create ZIP backup
        $app.createBackup(e.request.context(), backupName);
        return e.json(200, { success: true, file: backupName });
    } catch (err) {
        // If today's backup file already exists
        return e.json(200, { success: true, file: backupName, note: "File cadangan sudah ada" });
    }
}, $apis.requireAuth());