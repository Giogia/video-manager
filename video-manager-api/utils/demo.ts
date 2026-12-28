import { log } from "console"
import { randomUUID } from "crypto"
import { createReadStream, existsSync } from "fs"
import { dirname, resolve } from "path"
import { fileURLToPath } from "url"
import mongoose from "mongoose"

import { NodeModel } from "../schema/node"
import { loadBucket } from "./database"
import { removeFile, removeFiles, uploadFile } from "./file"
import { addNode, removeNode } from "./node"

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const SAMPLE_FOLDER_NAME = "Sample Videos"
const DEMO_ASSETS_DIR = [
   resolve(__dirname, "../assets/demo"),
   resolve(__dirname, "../../assets/demo")
].find(dir => existsSync(dir)) || resolve(__dirname, "../assets/demo")

const DEMO_VIDEOS = [
   { file: "sample-landscape.mp4", name: "Landscape Demo.mp4" },
   { file: "sample-portrait.mp4", name: "Portrait Demo.mp4" }
]

const CLEANUP_MIN_INTERVAL_MS = 5 * 60 * 1000
const CLEANUP_SCHEDULE_INTERVAL_MS = 10 * 60 * 1000

let lastCleanupAt = 0
let maintenanceRunning = false

function getDemoTtlMinutes(): number {
   const parsed = Number(process.env.DEMO_TTL_MINUTES || 0)
   return Number.isFinite(parsed) && parsed > 0 ? parsed : 0
}

/**
 * Seeds sample demo videos into GridFS and the database when `DEMO_SEED=true`.
 */
export async function seedDemoData() {
   if (process.env.DEMO_SEED !== "true") return

   if (await NodeModel.countDocuments({ seeded: true }) > 0) return

   let folder = await NodeModel.findOne({ parent: "", name: SAMPLE_FOLDER_NAME })

   if (!folder) {
      folder = await addNode({
         parent: "",
         name: SAMPLE_FOLDER_NAME,
         seeded: true
      })
      await folder.save()
   } else if (!folder.seeded) {
      await NodeModel.updateOne({ id: folder.id }, { seeded: true })
   }

   for (const { file, name } of DEMO_VIDEOS) {
      const existing = await NodeModel.findOne({ parent: folder.id, name })
      if (existing) {
         if (!existing.seeded) {
            await NodeModel.updateOne({ id: existing.id }, { seeded: true })
         }
         continue
      }

      const assetPath = resolve(DEMO_ASSETS_DIR, file)
      if (!existsSync(assetPath)) {
         log(`Demo asset not found: ${assetPath}`)
         continue
      }

      const fileId = randomUUID()
      const readStream = createReadStream(assetPath)
      const uploadStream = uploadFile(fileId, { contentType: "video/mp4" })

      await new Promise<void>((resolvePromise, rejectPromise) => {
         readStream.on("error", rejectPromise)
         uploadStream.on("error", rejectPromise)
         uploadStream.on("finish", () => resolvePromise())
         readStream.pipe(uploadStream)
      })

      const videoNode = await addNode({
         parent: folder.id,
         name,
         data: fileId,
         seeded: true
      })
      await videoNode.save()
   }

   log("Demo sample videos seeded")
}

/**
 * Removes expired visitor uploads/folders and orphaned GridFS blobs when `DEMO_TTL_MINUTES > 0`.
 */
export async function cleanupExpiredDemoData(force = false) {
   const ttlMinutes = getDemoTtlMinutes()
   if (ttlMinutes <= 0) return

   const now = Date.now()
   if (!force && now - lastCleanupAt < CLEANUP_MIN_INTERVAL_MS) return
   if (maintenanceRunning) return

   maintenanceRunning = true
   lastCleanupAt = now

   try {
      const cutoff = new Date(now - ttlMinutes * 60 * 1000)

      const expiredNodes = await NodeModel.find({
         seeded: { $ne: true },
         createdAt: { $lt: cutoff }
      })

      for (const node of expiredNodes) {
         if (node.data) {
            await removeFile(node.data).catch(() => undefined)
         } else {
            await removeFiles(node.id).catch(() => undefined)
         }
         await removeNode(node.id).catch(() => undefined)
      }

      const activeDataIds = new Set(
         (await NodeModel.distinct("data", { data: { $exists: true, $ne: null } })) as string[]
      )

      const orphanedFiles = await mongoose.connection.db
         .collection("uploads.files")
         .find({ uploadDate: { $lt: cutoff } })
         .toArray()

      const bucket = loadBucket()

      for (const file of orphanedFiles) {
         if (!activeDataIds.has(file.filename)) {
            await bucket.delete(file._id).catch(() => undefined)
         }
      }

      if (expiredNodes.length > 0) {
         log(`Cleaned up ${expiredNodes.length} expired demo node(s)`)
      }

      if (process.env.DEMO_SEED === "true" && await NodeModel.countDocuments({ seeded: true }) === 0) {
         await seedDemoData()
      }
   } finally {
      maintenanceRunning = false
   }
}

/**
 * Runs initial demo cleanup/seeding and schedules periodic expiry checks.
 */
export async function startDemoMaintenance() {
   await cleanupExpiredDemoData(true)
   await seedDemoData()

   if (getDemoTtlMinutes() > 0) {
      setInterval(() => {
         cleanupExpiredDemoData().catch(err => log("Demo cleanup error:", err))
      }, CLEANUP_SCHEDULE_INTERVAL_MS).unref()
   }
}
