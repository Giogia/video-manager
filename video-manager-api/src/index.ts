import "reflect-metadata"

import { log } from "console"
import express, { NextFunction, Request, Response } from "express"
import mongoose from "mongoose"

import { buildSchema } from "type-graphql"
import { createYoga } from "graphql-yoga"

import { DirectoryResolver } from "../resolvers/directory"
import { VideoResolver } from "../resolvers/video"
import { graphqlUploadExpress } from "../utils/upload"
import { loadDatabase } from "../utils/database"
import { cleanupExpiredDemoData, startDemoMaintenance } from "../utils/demo"
import { streamVideo } from "../utils/stream"

function createCorsMiddleware() {
   const rawOrigins = process.env.CLIENT_URL
   const allowedOrigins = rawOrigins
      ? rawOrigins.split(",").map(origin => origin.trim().replace(/\/+$/, "")).filter(Boolean)
      : []

   return (req: Request, res: Response, next: NextFunction) => {
      const origin = req.headers.origin

      if (allowedOrigins.length === 0) {
         res.setHeader("Access-Control-Allow-Origin", "*")
      } else if (origin && allowedOrigins.includes(origin)) {
         res.setHeader("Access-Control-Allow-Origin", origin)
         res.setHeader("Vary", "Origin")
      }

      res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
      res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, Range")
      res.setHeader("Access-Control-Expose-Headers", "Content-Range, Accept-Ranges, Content-Length")

      if (req.method === "OPTIONS") {
         res.status(204).end()
         return
      }

      next()
   }
}

/**
 * Starts the application by setting up the necessary configurations,
 * routes, and listening on the specified port.
 * @returns A Promise that resolves when the application has started successfully.
 */
async function start() {

   const app = express()
   const port = Number(process.env.PORT || 4000)
   const maxFileSizeMb = Number(process.env.MAX_FILE_SIZE_MB || 25)

   app.use(createCorsMiddleware())

   // Health check endpoint for hosting providers and keep-alive pings
   app.get("/healthz", (_req: Request, res: Response) => {
      const connected = mongoose.connection.readyState === 1

      if (connected) {
         cleanupExpiredDemoData().catch(() => undefined)
         res.status(200).json({ status: "ok", db: "connected" })
         return
      }

      res.status(503).json({ status: "degraded", db: "disconnected" })
   })

   // Build the GraphQL schema
   const schema = await buildSchema({
      resolvers: [DirectoryResolver, VideoResolver],
      emitSchemaFile: process.env.NODE_ENV !== "production",
   })

   // Enable file uploads with size guardrails
   app.use(graphqlUploadExpress({
      maxFileSize: maxFileSizeMb * 1024 * 1024,
      maxFiles: 1
   }))

   app.use((err: { status?: number; statusCode?: number; name?: string }, _req: Request, res: Response, next: NextFunction) => {
      if (err && (err.status === 413 || err.statusCode === 413 || err.name === "PayloadTooLargeError")) {
         res.status(413).json({
            errors: [{ message: `File is too large. Maximum allowed size is ${maxFileSizeMb} MB.` }]
         })
         return
      }
      next(err)
   })

   // Set up the Yoga server and GraphiQL (CORS is handled by Express middleware above)
   app.use("/graphql", createYoga({
      schema,
      cors: false,
      graphiql: { title: "API Documentation" }
   }))

   // Set up the route for streaming videos
   app.get("/videos/:id", streamVideo)

   // Connect to database and run demo maintenance before accepting traffic
   await loadDatabase()
   await startDemoMaintenance()

   app.listen(port, () => {
      log(`Server listening on port ${port}`)
   })
}

// Start the server
start().catch(err => {
   console.error("Failed to start server:", err)
   process.exit(1)
})