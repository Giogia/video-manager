import React, { useEffect } from 'react'
import { useQueryLoader } from 'react-relay'
import { useLocation } from 'react-router-dom'

import ExplorerSchema, { ExplorerQuery } from '../components/Explorer/__generated__/ExplorerQuery.graphql'

import { App } from './App.ui'

/**
 * Component wrapper fetching route data
 */
export const AppWithFetch = ({ ...props }) => {

   const { pathname } = useLocation()
   const [explorerQueryRef, loadExplorerQuery] = useQueryLoader<ExplorerQuery>(ExplorerSchema)

   useEffect(() => {
      loadExplorerQuery(
         { path: pathname, name: '' },
         { fetchPolicy: 'store-and-network' }
      )
   }, [pathname, loadExplorerQuery])

   return (
      <App {...props}
         explorerQueryRef={explorerQueryRef}
      />
   )
}