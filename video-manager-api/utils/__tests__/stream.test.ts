import { parseRange } from "../stream"

describe("Stream utils", () => {

   describe("parseRange", () => {

      test("parses open-ended range from start", () => {
         expect(parseRange("bytes=0-", 5000, 1024)).toEqual({ start: 0, end: 1023 })
         expect(parseRange("bytes=4500-", 5000, 1024)).toEqual({ start: 4500, end: 4999 })
      })

      test("parses explicit inclusive range", () => {
         expect(parseRange("bytes=100-199", 5000, 1024)).toEqual({ start: 100, end: 199 })
         expect(parseRange("bytes=0-0", 5000, 1024)).toEqual({ start: 0, end: 0 })
      })

      test("clamps end beyond total length", () => {
         expect(parseRange("bytes=100-9999", 500, 1024)).toEqual({ start: 100, end: 499 })
      })

      test("parses suffix range", () => {
         expect(parseRange("bytes=-50", 500, 1024)).toEqual({ start: 450, end: 499 })
         expect(parseRange("bytes=-9999", 500, 1024)).toEqual({ start: 0, end: 499 })
      })

      test("returns null for invalid or unsatisfiable ranges", () => {
         expect(parseRange("bytes=500-600", 500, 1024)).toBeNull()
         expect(parseRange("bytes=200-100", 500, 1024)).toBeNull()
         expect(parseRange("bytes=-", 500, 1024)).toBeNull()
         expect(parseRange("bytes=-0", 500, 1024)).toBeNull()
         expect(parseRange("items=0-10", 500, 1024)).toBeNull()
         expect(parseRange("bytes=0-10", 0, 1024)).toBeNull()
      })
   })
})
