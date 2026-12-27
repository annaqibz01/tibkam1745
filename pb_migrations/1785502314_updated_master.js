/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_437968536")

  // update collection data
  unmarshal({
    "createRule": "@request.auth.role ~ \"admin\"",
    "updateRule": "@request.auth.role ~ \"admin\""
  }, collection)

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_437968536")

  // update collection data
  unmarshal({
    "createRule": "@request.auth.id != \"\" && @request.auth.role != \"umum\"",
    "updateRule": "@request.auth.id != \"\" && @request.auth.role != \"umum\""
  }, collection)

  return app.save(collection)
})
