/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("_pb_users_auth_")

  // update collection data
  unmarshal({
    "createRule": "@request.auth.role = \"admin\" || (@request.auth.role = \"admin_rambut\" && @request.body.role = \"rambut\")",
    "listRule": "@request.auth.role = \"admin\" || \n(@request.auth.role = \"admin_rambut\" && (role = \"rambut\" || id = @request.auth.id)) || \n(@request.auth.id != \"\" && id = @request.auth.id) || \n(@request.auth.id = \"\" && (@request.query.filter ~ \"username\" || @request.query.filter ~ \"email\"))",
    "updateRule": "@request.auth.role = \"admin\" || (@request.auth.role = \"admin_rambut\" && role = \"rambut\") || id = @request.auth.id",
    "viewRule": "@request.auth.role = \"admin\" || (@request.auth.role = \"admin_rambut\" && (role = \"rambut\" || id = @request.auth.id)) || id = @request.auth.id"
  }, collection)

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("_pb_users_auth_")

  // update collection data
  unmarshal({
    "createRule": "@request.auth.role = \"admin\"",
    "listRule": "id = @request.auth.id || @request.auth.id = \"\" || @request.auth.id != \"\"",
    "updateRule": "id = @request.auth.id || (@request.auth.role = \"admin\" && role != \"admin\")",
    "viewRule": "id = @request.auth.id || @request.auth.id = \"\" || @request.auth.id != \"\""
  }, collection)

  return app.save(collection)
})
