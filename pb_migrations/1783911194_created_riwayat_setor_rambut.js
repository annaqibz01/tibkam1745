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
        "cascadeDelete": false,
        "collectionId": "pbc_998513226",
        "help": "Relasi ke baris wajib setor terkait",
        "hidden": false,
        "id": "relation3636458572",
        "maxSelect": 0,
        "minSelect": 0,
        "name": "wajib_setor",
        "presentable": false,
        "required": false,
        "system": false,
        "type": "relation"
      },
      {
        "cascadeDelete": false,
        "collectionId": "pbc_437968536",
        "help": "Relasi ke data santri",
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
        "autogeneratePattern": "",
        "help": "Identifier id_pps santri",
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
        "collectionId": "pbc_3849921387",
        "help": "Periode setoran terkait",
        "hidden": false,
        "id": "relation2479042035",
        "maxSelect": 0,
        "minSelect": 0,
        "name": "periode",
        "presentable": false,
        "required": false,
        "system": false,
        "type": "relation"
      },
      {
        "help": "Waktu eksekusi Masehi",
        "hidden": false,
        "id": "date3754309857",
        "max": "",
        "min": "",
        "name": "tanggal_setor",
        "presentable": false,
        "required": true,
        "system": false,
        "type": "date"
      },
      {
        "autogeneratePattern": "",
        "help": "Format teks Waktu Istiwa' (misal: \"14:15:30 WIS\")",
        "hidden": false,
        "id": "text4183405481",
        "max": 0,
        "min": 0,
        "name": "waktu_wis",
        "pattern": "",
        "presentable": false,
        "primaryKey": false,
        "required": true,
        "system": false,
        "type": "text"
      },
      {
        "cascadeDelete": false,
        "collectionId": "_pb_users_auth_",
        "help": "Operator/User yang mengeksekusi",
        "hidden": false,
        "id": "relation1079936433",
        "maxSelect": 0,
        "minSelect": 0,
        "name": "petugas_eksekutor",
        "presentable": false,
        "required": false,
        "system": false,
        "type": "relation"
      },
      {
        "autogeneratePattern": "",
        "help": "Catatan opsional",
        "hidden": false,
        "id": "text3997586853",
        "max": 0,
        "min": 0,
        "name": "catatan",
        "pattern": "",
        "presentable": false,
        "primaryKey": false,
        "required": false,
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
    "id": "pbc_446653980",
    "indexes": [
      "CREATE INDEX `idx_r3vt97h1oj` ON `riwayat_setor_rambut` (`id_pps`)"
    ],
    "listRule": null,
    "name": "riwayat_setor_rambut",
    "system": false,
    "type": "base",
    "updateRule": null,
    "viewRule": null
  });

  return app.save(collection);
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_446653980");

  return app.delete(collection);
})
