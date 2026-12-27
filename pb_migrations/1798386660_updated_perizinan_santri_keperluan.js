/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("perizinan_santri")
  const keperluanField = collection.fields.getByName("keperluan")

  // 1. Temporarily widen select values to the union of old and new keys
  // so legacy records can be migrated without failing validation.
  keperluanField.values = [
    "ngempit",
    "toko_bangunan",
    "pijet",
    "klinik",
    "keperluan_pondok",
    "lainnya",
    "atm_bank",
    "tugas"
  ]
  app.save(collection)

  // 2. Migrate legacy records while preserving existing keterangan audit notes.
  let tugasRecords = []
  try {
    tugasRecords = app.findRecordsByFilter(
      "perizinan_santri",
      'keperluan = "tugas"',
      "",
      0,
      0
    )
  } catch (_) {
    tugasRecords = []
  }
  for (const record of tugasRecords) {
    record.set("keperluan", "keperluan_pondok")
    const existingNote = (record.getString("keterangan") || "").trim()
    if (!existingNote) {
      record.set("keterangan", "Keperluan Pondok (migrasi dari tugas)")
    }
    app.save(record)
  }

  let atmRecords = []
  try {
    atmRecords = app.findRecordsByFilter(
      "perizinan_santri",
      'keperluan = "atm_bank"',
      "",
      0,
      0
    )
  } catch (_) {
    atmRecords = []
  }
  for (const record of atmRecords) {
    record.set("keperluan", "lainnya")
    const existingNote = (record.getString("keterangan") || "").trim()
    if (!existingNote) {
      record.set("keterangan", "ATM / Bank")
    }
    app.save(record)
  }

  // 3. Narrow select values to the final 6 options without touching API rules.
  const updatedCollection = app.findCollectionByNameOrId("perizinan_santri")
  const updatedField = updatedCollection.fields.getByName("keperluan")
  updatedField.values = [
    "ngempit",
    "toko_bangunan",
    "pijet",
    "klinik",
    "keperluan_pondok",
    "lainnya"
  ]
  return app.save(updatedCollection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("perizinan_santri")
  const keperluanField = collection.fields.getByName("keperluan")
  keperluanField.values = [
    "ngempit",
    "klinik",
    "toko_bangunan",
    "atm_bank",
    "tugas",
    "lainnya"
  ]
  return app.save(collection)
})
