/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_437968536")

  // update collection data
  unmarshal({
    "indexes": [
      "CREATE UNIQUE INDEX `idx_3y30l4k97e` ON `master` (`id_pps`)"
    ]
  }, collection)

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_437968536")

  // update collection data
  unmarshal({
    "indexes": []
  }, collection)

  return app.save(collection)
})
