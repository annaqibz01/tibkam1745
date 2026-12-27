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
        "help": "Kunci utama pencarian barcode/scan",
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
        "help": "Alasan santri masuk daftar wajib",
        "hidden": false,
        "id": "select3762096249",
        "maxSelect": 0,
        "name": "kategori_wajib",
        "presentable": false,
        "required": false,
        "system": false,
        "type": "select",
        "values": [
          "aliyah",
          "kuliah_syariah",
          "pengurus_petugas"
        ]
      },
      {
        "help": "Status real-time pada periode berjalan",
        "hidden": false,
        "id": "select2355403831",
        "maxSelect": 0,
        "name": "status_setor",
        "presentable": false,
        "required": false,
        "system": false,
        "type": "select",
        "values": [
          "belum",
          "sudah",
          "dispensasi"
        ]
      },
      {
        "help": "Waktu saat santri berhasil setor",
        "hidden": false,
        "id": "date3754309857",
        "max": "",
        "min": "",
        "name": "tanggal_setor",
        "presentable": false,
        "required": false,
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
    "id": "pbc_998513226",
    "indexes": [
      "CREATE INDEX `idx_f61dxbrmky` ON `wajib_setor_rambut` (`id_pps`)"
    ],
    "listRule": null,
    "name": "wajib_setor_rambut",
    "system": false,
    "type": "base",
    "updateRule": null,
    "viewRule": null
  });

  return app.save(collection);
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_998513226");

  return app.delete(collection);
})
