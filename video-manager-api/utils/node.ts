import { randomUUID } from "crypto"
import { sep } from "path"
import { PipelineStage } from "mongoose"

import { Node, NodeInput, NodeModel, NodeUpdate } from "../schema/node"
import { isRoot } from "./path"

/**
 * Adds a new node with the specified name, parent, and data.
 * @param name - The name of the node.
 * @param parent - The parent of the node.
 * @param data - The data associated with the node.
 * @param seeded - Whether the node is a seeded demo entry.
 * @returns A Promise that resolves to the newly created node.
 */
export async function addNode({ name, parent, data, seeded }: NodeInput) {

   return new NodeModel({
      id: randomUUID(),
      name,
      parent,
      data,
      seeded: Boolean(seeded),
      createdAt: new Date()
   })
}

/**
 * Edits a node identified by the specified path with the provided update.
 * @param path - The path of the node to edit.
 * @param update - The update to apply to the node.
 * @returns A Promise that resolves when the node is successfully updated.
 */
export async function editNode(path: string, update: NodeUpdate) {

   const target = await findNode(path)

   if (!target || !target.id) {
      return { matchedCount: 0, modifiedCount: 0 }
   }

   return NodeModel.updateOne(
      {
         id: target.id,
         parent: target.parent,
         name: target.name
      },
      update
   )
}

/**
 * Removes a node and its children identified by the specified parent.
 * @param parent - The parent of the node to remove.
 * @returns A Promise that resolves when the node and its children are successfully removed.
 */
export async function removeNode(parent: string) {

   const childrenNodes = await findChildren(parent)

   const ids = childrenNodes.reduce((ids, { id, children = [] }) => ([
      ...ids,
      ...children.map(({ id }) => id),
      id
   ]), [parent])

   return NodeModel.deleteMany({
      id: { $in: ids }
   })
}

/**
 * Finds a node identified by the specified path by walking segments from root.
 * @param path - The path of the node to find.
 * @returns A Promise that resolves to the found node or null if not found.
 */
export async function findNode(path: string): Promise<Node | null> {

   if (isRoot(path)) return {
      id: "",
      name: "",
      parent: ""
   } as Node

   const segments = decodeURI(path)
      .split(sep)
      .filter(Boolean)

   if (segments.length === 0) return {
      id: "",
      name: "",
      parent: ""
   } as Node

   let currentParent = ""
   let currentNode: Node | null = null

   for (const segment of segments) {
      currentNode = await NodeModel.findOne({
         name: segment,
         parent: currentParent
      })

      if (!currentNode) return null

      currentParent = currentNode.id
   }

   return currentNode
}

/**
 * Finds nodes that match the provided search criteria.
 * @param options - The search criteria for finding nodes.
 * @returns A Promise that resolves to an array of the found nodes.
 */
export async function findNodes({ path, ...node }: Record<string, string | { $regex: RegExp }>): Promise<Node[]> {

   const parentNode = await findNode(path as string)

   if (!parentNode) return []

   return NodeModel.find({
      ...node,
      parent: parentNode.id
   })
}

/**
 * Checks whether `candidateId` is the same node as `ancestorId` or one of its descendants.
 * @param ancestorId - The potential ancestor node ID.
 * @param candidateId - The candidate node ID to check.
 * @returns True if `candidateId` equals `ancestorId` or lies within its subtree.
 */
export async function isDescendant(ancestorId: string, candidateId: string): Promise<boolean> {

   if (!ancestorId) return false
   if (ancestorId === candidateId) return true

   const childrenNodes = await findChildren(ancestorId)

   return childrenNodes.some(({ id, children = [] }) => (
      id === candidateId || children.some(child => child.id === candidateId)
   ))
}

/**
 * Finds the children nodes of the specified parent with optional graph lookup options.
 * @param parent - The parent node ID.
 * @param options - Optional graph lookup options.
 * @returns A Promise that resolves to an array of the found children nodes.
 */
export async function findChildren(parent: string, options: Partial<PipelineStage.GraphLookup["$graphLookup"]> = {}): Promise<Node[]> {

   return NodeModel.aggregate([
      {
         $match: { parent }
      },
      {
         $graphLookup: {
            from: "nodes",
            as: "children",
            startWith: "$id",
            connectFromField: "id",
            connectToField: "parent",
            depthField: "depth",
            ...options
         }
      }
   ])
}