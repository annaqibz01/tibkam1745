/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_998513226")

  // update collection data
  unmarshal({
    "createRule": "@request.auth.id != \"\" && @request.auth.role ~ \"admin\"",
    "deleteRule": "@request.auth.id != \"\" && @request.auth.role ~ \"admin\"",
    "updateRule": "@request.auth.id != \"\" && (@request.auth.role ~ \"admin\" || @request.auth.role = \"rambut\")"
  }, collection)

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_998513226")

  // update collection data
  unmarshal({
    "createRule": "@request.auth.id != \"\" && @request.auth.role = \"admin\"",
    "deleteRule": "@request.auth.id != \"\" && @request.auth.role = \"admin\"",
    "updateRule": "@request.auth.id != \"\" && (@request.auth.role = \"admin\" || @request.auth.role = \"rambut\")"
  }, collection)

  return app.save(collection)
})
