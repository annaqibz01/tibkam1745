/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const usersCollection = app.findCollectionByNameOrId("_pb_users_auth_")
  unmarshal({
    "manageRule": "@request.auth.role = \"admin\""
  }, usersCollection)
  app.save(usersCollection)

  const masterCollection = app.findCollectionByNameOrId("pbc_437968536")
  unmarshal({
    "createRule": "@request.auth.role = \"admin\"",
    "updateRule": "@request.auth.role = \"admin\""
  }, masterCollection)
  return app.save(masterCollection)
}, (app) => {
  const usersCollection = app.findCollectionByNameOrId("_pb_users_auth_")
  unmarshal({
    "manageRule": "@request.auth.role ~ \"admin\""
  }, usersCollection)
  app.save(usersCollection)

  const masterCollection = app.findCollectionByNameOrId("pbc_437968536")
  unmarshal({
    "createRule": "@request.auth.role ~ \"admin\"",
    "updateRule": "@request.auth.role ~ \"admin\""
  }, masterCollection)
  return app.save(masterCollection)
})
