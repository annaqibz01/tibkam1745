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
        "help": "Tanggal Masehi (misal: 2026-07-12)",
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
        "help": "Angka hari Hijriyah (misal: 27)",
        "hidden": false,
        "id": "number3784378944",
        "max": 30,
        "min": 1,
        "name": "tanggal_hijri",
        "onlyInt": false,
        "presentable": false,
        "required": false,
        "system": false,
        "type": "number"
      },
      {
        "help": "Angka bulan Hijriyah (1 = Muharram)",
        "hidden": false,
        "id": "number3931004798",
        "max": 12,
        "min": 1,
        "name": "bulan_hijri_angka",
        "onlyInt": false,
        "presentable": false,
        "required": false,
        "system": false,
        "type": "number"
      },
      {
        "help": "Nama bulan resmi Sidogiri",
        "hidden": false,
        "id": "select3715588412",
        "maxSelect": 0,
        "name": "bulan_hijri_nama",
        "presentable": false,
        "required": false,
        "system": false,
        "type": "select",
        "values": [
          "Muharram",
          "Safar",
          "Rabi'ul Awal",
          "Rabi'ul Akhir",
          "Jumadil Ula",
          "Jumadil Akhir",
          "Rajab",
          "Sya'ban",
          "Ramadhan",
          "Syawwal",
          "Dzulqa'dah",
          "Dzulhijjah"
        ]
      },
      {
        "help": "Contoh: 1448",
        "hidden": false,
        "id": "number3175663226",
        "max": null,
        "min": 1400,
        "name": "tahun_hijri",
        "onlyInt": false,
        "presentable": false,
        "required": false,
        "system": false,
        "type": "number"
      },
      {
        "autogeneratePattern": "",
        "help": "Format rapi (misal: \"27 Muharram 1448 H\")",
        "hidden": false,
        "id": "text2439357691",
        "max": 0,
        "min": 0,
        "name": "string_hijri",
        "pattern": "",
        "presentable": false,
        "primaryKey": false,
        "required": true,
        "system": false,
        "type": "text"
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
    "id": "pbc_3197742717",
    "indexes": [
      "CREATE UNIQUE INDEX `idx_0y21v4hhv3` ON `kalender_hijriyah` (`tanggal_masehi`)"
    ],
    "listRule": null,
    "name": "kalender_hijriyah",
    "system": false,
    "type": "base",
    "updateRule": null,
    "viewRule": null
  });

  return app.save(collection);
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_3197742717");

  return app.delete(collection);
})
