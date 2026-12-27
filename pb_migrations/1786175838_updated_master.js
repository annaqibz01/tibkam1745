/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_437968536")

  // add field
  collection.fields.addAt(29, new Field({
    "help": "",
    "hidden": false,
    "id": "file3940301797",
    "maxSelect": 0,
    "maxSize": 0,
    "mimeTypes": [
      "image/jpeg",
      "image/png",
      "image/webp"
    ],
    "name": "foto",
    "presentable": false,
    "protected": false,
    "required": false,
    "system": false,
    "thumbs": null,
    "type": "file"
  }))

  // add field
  collection.fields.addAt(30, new Field({
    "autogeneratePattern": "",
    "help": "Menyimpan riwayat folder asal (misal: \"1447-1448\") sebagai acuan pengecekan inkremental",
    "hidden": false,
    "id": "text1284448965",
    "max": 0,
    "min": 0,
    "name": "foto_subfolder",
    "pattern": "",
    "presentable": false,
    "primaryKey": false,
    "required": false,
    "system": false,
    "type": "text"
  }))

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_437968536")

  // remove field
  collection.fields.removeById("file3940301797")

  // remove field
  collection.fields.removeById("text1284448965")

  return app.save(collection)
})
