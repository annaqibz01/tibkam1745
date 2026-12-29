// pb_hooks/first_boot_setup.pb.js
// First-boot administrator setup routes for PocketBase v0.23+ / v0.39.5.
// Permanently closes once at least one user record exists in the `users` collection.

routerAdd("GET", "/api/setup/status", (e) => {
    try {
        const count = $app.countRecords("users");
        return e.json(200, { needsSetup: count === 0 });
    } catch (err) {
        $app.logger().error("first_boot_setup: failed to check users count", "error", String(err));
        return e.json(500, { message: "Gagal memeriksa status setup awal." });
    }
});

routerAdd("POST", "/api/setup/init-admin", (e) => {
    const info = e.requestInfo();
    const body = info && info.body ? info.body : {};

    const username = typeof body.username === "string" ? body.username.trim() : "";
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const passwordConfirm = typeof body.passwordConfirm === "string" ? body.passwordConfirm : "";

    const fields = {};
    const usernamePattern = /^[a-zA-Z0-9._-]+$/;
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!username) {
        fields.username = "Username wajib diisi.";
    } else if (username.length < 3 || username.length > 50) {
        fields.username = "Username harus terdiri dari 3 hingga 50 karakter.";
    } else if (!usernamePattern.test(username)) {
        fields.username = "Username hanya boleh berisi huruf, angka, titik, garis bawah, atau tanda hubung.";
    }

    if (!name) {
        fields.name = "Nama lengkap wajib diisi.";
    }

    if (email && !emailPattern.test(email)) {
        fields.email = "Format email tidak valid.";
    }

    if (!password) {
        fields.password = "Kata sandi wajib diisi.";
    } else if (password.length < 8) {
        fields.password = "Kata sandi minimal 8 karakter.";
    }

    if (!passwordConfirm) {
        fields.passwordConfirm = "Konfirmasi kata sandi wajib diisi.";
    } else if (passwordConfirm !== password) {
        fields.passwordConfirm = "Konfirmasi kata sandi tidak cocok.";
    }

    if (Object.keys(fields).length > 0) {
        return e.json(400, {
            message: "Data administrator tidak valid. Periksa kembali kolom yang ditandai.",
            fields: fields,
        });
    }

    let alreadyInitialized = false;

    try {
        $app.runInTransaction((txApp) => {
            const existingCount = txApp.countRecords("users");
            if (existingCount > 0) {
                alreadyInitialized = true;
                return;
            }

            const collection = txApp.findCollectionByNameOrId("users");
            const record = new Record(collection);

            record.set("username", username);
            record.set("name", name);
            if (email) {
                record.set("email", email);
            }
            record.set("password", password);
            record.set("passwordConfirm", passwordConfirm);
            record.set("role", "admin");
            record.set("status", true);
            record.set("emailVisibility", true);
            record.set("verified", true);

            txApp.save(record);
        });
    } catch (err) {
        const errText = String(err || "").toLowerCase();
        $app.logger().error("first_boot_setup: failed to create initial admin", "error", String(err));

        if (errText.includes("unique") || errText.includes("already exists") || errText.includes("constraint")) {
            return e.json(400, {
                message: "Username atau email sudah digunakan.",
                fields: { username: "Username atau email sudah digunakan." },
            });
        }

        if (errText.includes("validation") || errText.includes("invalid") || errText.includes("min")) {
            return e.json(400, {
                message: "Validasi data administrator ditolak oleh server.",
            });
        }

        return e.json(500, {
            message: "Gagal membuat akun administrator awal.",
        });
    }

    if (alreadyInitialized) {
        return e.json(409, {
            message: "Akun administrator awal sudah pernah dibuat.",
        });
    }

    return e.json(201, {
        ok: true,
        username: username,
    });
});
