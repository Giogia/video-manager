import { log } from "console"
import { Request, Response } from "express"

import { findFile, streamFile } from "./file"

const DEFAULT_CHUNK_SIZE = 1024 * 1024

export interface ByteRange {
   start: number
   end: number
}

/**
 * Parses an HTTP Range header against a known resource length.
 * Returns inclusive byte bounds `{ start, end }`, or `null` when unsatisfiable/invalid.
 */
export function parseRange(range: string, length: number, chunkSize = DEFAULT_CHUNK_SIZE): ByteRange | null {

   if (length <= 0) return null

   const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim())
   if (!match) return null

   const [, startRaw, endRaw] = match

   if (!startRaw && !endRaw) return null

   let start: number
   let end: number

   if (!startRaw && endRaw) {
      const suffixLength = parseInt(endRaw, 10)
      if (Number.isNaN(suffixLength) || suffixLength <= 0) return null
      start = Math.max(length - suffixLength, 0)
      end = length - 1
   } else {
      start = parseInt(startRaw, 10)
      if (Number.isNaN(start) || start < 0 || start >= length) return null

      if (endRaw) {
         const parsedEnd = parseInt(endRaw, 10)
         if (Number.isNaN(parsedEnd)) return null
         end = Math.min(parsedEnd, length - 1)
      } else {
         end = Math.min(start + chunkSize - 1, length - 1)
      }
   }

   if (start > end) return null

   return { start, end }
}

/**
 * Retrieves the range values for a video file based on the specified range header.
 * @param id - The ID of the video file.
 * @param range - The range header value specifying the desired byte range (optional).
 * @returns An object containing the start, end, length, and contentType of the video file.
 */
export async function getRangeValues(id: string, range = "bytes=0-") {

   const { chunkSize = DEFAULT_CHUNK_SIZE, length = 0, contentType = "video/mp4" } = await findFile(id)
   const parsed = parseRange(range, length, chunkSize)

   return {
      start: parsed?.start ?? 0,
      end: parsed?.end ?? Math.max(length - 1, 0),
      length,
      contentType
   }
}

/**
 * Streams a video file to the response based on the specified ID and range header.
 * @param req - The request object.
 * @param res - The response object.
 */
export async function streamVideo(req: Request, res: Response) {

   const { id } = req.params
   const { range } = req.headers

   try {
      const file = await findFile(id)

      if (!file || !file._id) {
         res.status(404).json({ error: "Video not found." })
         return
      }

      const { length, chunkSize = DEFAULT_CHUNK_SIZE, contentType = "video/mp4" } = file

      const commonHeaders = {
         "Accept-Ranges": "bytes",
         "Cache-Control": "public, max-age=31536000, immutable",
         "Cross-Origin-Resource-Policy": "cross-origin",
         "Content-Type": contentType
      }

      if (range) {
         const parsed = parseRange(range, length, chunkSize)

         if (!parsed) {
            res.status(416)
               .set("Content-Range", `bytes */${length}`)
               .end()
            return
         }

         const { start, end } = parsed

         res.writeHead(206, {
            ...commonHeaders,
            "Content-Range": `bytes ${start}-${end}/${length}`,
            "Content-Length": end - start + 1
         })

         // GridFS download stream `end` option is exclusive.
         const downloadStream = streamFile(id, { start, end: end + 1 })

         req.on("close", () => {
            if (!downloadStream.destroyed) downloadStream.destroy()
         })

         downloadStream
            .on("error", error => {
               log(error)
               if (!res.writableEnded) res.end()
            })
            .pipe(res)

         return
      }

      res.writeHead(200, {
         ...commonHeaders,
         "Content-Length": length
      })

      const downloadStream = streamFile(id)

      req.on("close", () => {
         if (!downloadStream.destroyed) downloadStream.destroy()
      })

      downloadStream
         .on("error", error => {
            log(error)
            if (!res.writableEnded) res.end()
         })
         .pipe(res)
   }
   catch (e) {
      log(`Cannot stream video ${id}. \n\n ${e}`)
      if (!res.headersSent) {
         res.status(500).json({ error: "Cannot stream video." })
      } else if (!res.writableEnded) {
         res.end()
      }
   }
}
