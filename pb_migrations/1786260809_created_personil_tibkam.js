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
        "collectionId": "pbc_437968536",
        "help": "Relasi ke record santri di collection master",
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
        "help": "Simpan ID PPS untuk pencarian cepat",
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
        "autogeneratePattern": "",
        "help": "Periode masa tugas",
        "hidden": false,
        "id": "text4272673977",
        "max": 0,
        "min": 0,
        "name": "periode_hijri",
        "pattern": "",
        "presentable": false,
        "primaryKey": false,
        "required": false,
        "system": false,
        "type": "text"
      },
      {
        "autogeneratePattern": "",
        "help": "Nama/posisi jabatan Tibkam",
        "hidden": false,
        "id": "text865601970",
        "max": 0,
        "min": 0,
        "name": "jabatan_tibkam",
        "pattern": "",
        "presentable": false,
        "primaryKey": false,
        "required": false,
        "system": false,
        "type": "text"
      },
      {
        "help": "Status keaktifan personil",
        "hidden": false,
        "id": "bool974871581",
        "name": "status_aktif",
        "presentable": false,
        "required": false,
        "system": false,
        "type": "bool"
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
    "id": "pbc_235078815",
    "indexes": [
      "CREATE UNIQUE INDEX `idx_wuctt0kxpk` ON `personil_tibkam` (`id_pps`)"
    ],
    "listRule": null,
    "name": "personil_tibkam",
    "system": false,
    "type": "base",
    "updateRule": null,
    "viewRule": null
  });

  return app.save(collection);
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_235078815");

  return app.delete(collection);
})
