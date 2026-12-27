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
        "help": "Contoh: \"Setoran Muharram 1448 H\"",
        "hidden": false,
        "id": "text3326359873",
        "max": 0,
        "min": 0,
        "name": "nama_periode",
        "pattern": "",
        "presentable": false,
        "primaryKey": false,
        "required": true,
        "system": false,
        "type": "text"
      },
      {
        "help": "Angka bulan Hijriyah (1–12)",
        "hidden": false,
        "id": "number2492255373",
        "max": 12,
        "min": 1,
        "name": "bulan_hijriyah_angka",
        "onlyInt": false,
        "presentable": false,
        "required": false,
        "system": false,
        "type": "number"
      },
      {
        "help": "Tahun Hijriyah (misal: 1448)",
        "hidden": false,
        "id": "number657419536",
        "max": null,
        "min": 1400,
        "name": "tahun_hijriyah",
        "onlyInt": false,
        "presentable": false,
        "required": false,
        "system": false,
        "type": "number"
      },
      {
        "help": "Tanggal awal periode setoran Masehi",
        "hidden": false,
        "id": "date1457279031",
        "max": "",
        "min": "",
        "name": "tanggal_mulai",
        "presentable": false,
        "required": true,
        "system": false,
        "type": "date"
      },
      {
        "help": "Batas akhir periode setoran Masehi",
        "hidden": false,
        "id": "date1490641408",
        "max": "",
        "min": "",
        "name": "tanggal_selesai",
        "presentable": false,
        "required": true,
        "system": false,
        "type": "date"
      },
      {
        "help": "Menandakan periode yang sedang berjalan",
        "hidden": false,
        "id": "select2601736822",
        "maxSelect": 0,
        "name": "status_periode",
        "presentable": false,
        "required": false,
        "system": false,
        "type": "select",
        "values": [
          "draft",
          "aktif",
          "selesai"
        ]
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
    "id": "pbc_3849921387",
    "indexes": [],
    "listRule": null,
    "name": "periode_rambut",
    "system": false,
    "type": "base",
    "updateRule": null,
    "viewRule": null
  });

  return app.save(collection);
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_3849921387");

  return app.delete(collection);
})
