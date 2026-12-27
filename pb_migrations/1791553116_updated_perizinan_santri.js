/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_666956418")

  // update collection data
  unmarshal({
    "indexes": [
      "CREATE INDEX `idx_he9mzhz1ur` ON `perizinan_santri` (\n  `id_pps`,\n  `tanggal_masehi`,\n  `status`,\n  `created`\n)"
    ]
  }, collection)

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_666956418")

  // update collection data
  unmarshal({
    "indexes": [
      "CREATE INDEX `idx_he9mzhz1ur` ON `perizinan_santri` (\n  `id_pps`,\n  `tanggal_masehi`\n)"
    ]
  }, collection)

  return app.save(collection)
})
