/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = new Collection({
    "createRule": null,
    "deleteRule": null,
    "fields": [
      {
        "autogeneratePattern": "[a-z0-9]{15}",
        "help": "",
        "hidden": false,
        "id": "text3208210256",
        "max": 15,
        "min": 15,
        "name": "id",
        "pattern": "^[a-z0-9]+$",
        "presentable": false,
        "primaryKey": true,
        "required": true,
        "system": true,
        "type": "text"
      },
      {
        "autogeneratePattern": "",
        "help": "ID PPS santri untuk lookup cepat barcode",
        "hidden": false,
        "id": "text3542548584",
        "max": 0,
        "min": 0,
        "name": "id_pps",
        "pattern": "",
        "presentable": false,
        "primaryKey": false,
        "required": true,
        "system": false,
        "type": "text"
      },
      {
        "cascadeDelete": false,
        "collectionId": "pbc_437968536",
        "help": "Relasi ke biodata lengkap santri",
        "hidden": false,
        "id": "relation960496133",
        "maxSelect": 0,
        "minSelect": 0,
        "name": "santri",
        "presentable": false,
        "required": false,
        "system": false,
        "type": "relation"
      },
      {
        "help": "Keperluan keluar pondok",
        "hidden": false,
        "id": "select1649519836",
        "maxSelect": 0,
        "name": "keperluan",
        "presentable": false,
        "required": false,
        "system": false,
        "type": "select",
        "values": [
          "ngempit",
          "klinik",
          "toko_bangunan",
          "atm_bank",
          "tugas",
          "lainnya"
        ]
      },
      {
        "autogeneratePattern": "",
        "help": "Detail toko / tujuan spesifik",
        "hidden": false,
        "id": "text2413303337",
        "max": 0,
        "min": 0,
        "name": "keterangan",
        "pattern": "",
        "presentable": false,
        "primaryKey": false,
        "required": false,
        "system": false,
        "type": "text"
      },
      {
        "autogeneratePattern": "",
        "help": "Teks tanggal Hijri (contoh: 27 Rabi'ul Awal 1448 H)",
        "hidden": false,
        "id": "text3784378944",
        "max": 0,
        "min": 0,
        "name": "tanggal_hijri",
        "pattern": "",
        "presentable": false,
        "primaryKey": false,
        "required": true,
        "system": false,
        "type": "text"
      },
      {
        "autogeneratePattern": "",
        "help": "Jam keluar (contoh: 03:45:12 WIS)",
        "hidden": false,
        "id": "text576220399",
        "max": 0,
        "min": 0,
        "name": "waktu_keluar_wis",
        "pattern": "",
        "presentable": false,
        "primaryKey": false,
        "required": false,
        "system": false,
        "type": "text"
      },
      {
        "autogeneratePattern": "",
        "help": "Jam kembali (contoh: 05:10:00 WIS)",
        "hidden": false,
        "id": "text2654116162",
        "max": 0,
        "min": 0,
        "name": "waktu_kembali_wis",
        "pattern": "",
        "presentable": false,
        "primaryKey": false,
        "required": false,
        "system": false,
        "type": "text"
      },
      {
        "help": "Status izin santri",
        "hidden": false,
        "id": "select2063623452",
        "maxSelect": 0,
        "name": "status",
        "presentable": false,
        "required": false,
        "system": false,
        "type": "select",
        "values": [
          "keluar",
          "kembali"
        ]
      },
      {
        "cascadeDelete": false,
        "collectionId": "_pb_users_auth_",
        "help": "Akun operator saat keluar",
        "hidden": false,
        "id": "relation3717647716",
        "maxSelect": 0,
        "minSelect": 0,
        "name": "petugas_keluar",
        "presentable": false,
        "required": false,
        "system": false,
        "type": "relation"
      },
      {
        "cascadeDelete": false,
        "collectionId": "_pb_users_auth_",
        "help": "Akun operator saat kembali",
        "hidden": false,
        "id": "relation2290187444",
        "maxSelect": 0,
        "minSelect": 0,
        "name": "petugas_kembali",
        "presentable": false,
        "required": false,
        "system": false,
        "type": "relation"
      },
      {
        "help": "Format YYYY-MM-DD untuk sorting & filter query",
        "hidden": false,
        "id": "date3717177400",
        "max": "",
        "min": "",
        "name": "tanggal_masehi",
        "presentable": false,
        "required": true,
        "system": false,
        "type": "date"
      },
      {
        "hidden": false,
        "id": "autodate2990389176",
        "name": "created",
        "onCreate": true,
        "onUpdate": false,
        "presentable": false,
        "system": false,
        "type": "autodate"
      },
      {
        "hidden": false,
        "id": "autodate3332085495",
        "name": "updated",
        "onCreate": true,
        "onUpdate": true,
        "presentable": false,
        "system": false,
        "type": "autodate"
      }
    ],
    "id": "pbc_666956418",
    "indexes": [
      "CREATE INDEX `idx_he9mzhz1ur` ON `perizinan_santri` (\n  `id_pps`,\n  `tanggal_masehi`\n)"
    ],
    "listRule": null,
    "name": "perizinan_santri",
    "system": false,
    "type": "base",
    "updateRule": null,
    "viewRule": null
  });

  return app.save(collection);
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_666956418");

  return app.delete(collection);
})
