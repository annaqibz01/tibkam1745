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
        "help": "Relasi ke data induk santri",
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
        "help": "Identifier id_pps untuk pencarian cepat",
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
        "help": "Contoh: \"Operator Daerah L\", \"Wakepma J\"",
        "hidden": false,
        "id": "text2491314772",
        "max": 0,
        "min": 0,
        "name": "jabatan",
        "pattern": "",
        "presentable": false,
        "primaryKey": false,
        "required": false,
        "system": false,
        "type": "text"
      },
      {
        "help": "Status aktifnya masa jabatan pengurus",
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
    "id": "pbc_2808023025",
    "indexes": [
      "CREATE INDEX `idx_ebgw61epiy` ON `pengurus_santri` (`id_pps`)"
    ],
    "listRule": null,
    "name": "pengurus_santri",
    "system": false,
    "type": "base",
    "updateRule": null,
    "viewRule": null
  });

  return app.save(collection);
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_2808023025");

  return app.delete(collection);
})
