// pb_hooks/custom_backup.pb.js

routerAdd("POST", "/api/custom-auto-backup", (e) => {
    // 1. Cek otentikasi user
    const authRecord = e.get("authRecord");
    if (!authRecord) {
        return e.json(401, { message: "Sesi tidak valid atau belum login!" });
    }

    // 2. Buat nama file backup harian (Format: auto_backup_YYYY-MM-DD.zip)
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    const todayStr = `${year}-${month}-${day}`;
    const backupName = `auto_backup_${todayStr}.zip`;

    try {
        // Panggil engine internal PocketBase untuk membuat file ZIP
        $app.createBackup(e.request.context(), backupName);
        return e.json(200, { success: true, file: backupName });
    } catch (err) {
        // Jika file cadangan hari ini sudah pernah dibuat sebelumnya
        return e.json(200, { success: true, file: backupName, note: "File cadangan sudah ada" });
    }
}, $apis.requireRecordAuth());