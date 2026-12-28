import React, { Suspense, useEffect, useState } from 'react'
import { PreloadedQuery } from 'react-relay'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

import { ExplorerQuery } from './__generated__/ExplorerQuery.graphql'
import { Explorer } from './Explorer.ui'
import { Folder } from '../Folder'
import { ExplorerWithError } from './Explorer.error'

/**
 * Represents the number of elements used to compose a loading skeleton,
 * based on the width of the window.
 */
const length = Math.max(1, Math.floor((window.innerWidth - 100) / 100))

/**
 * Component wrappers for loading stage
 */
export const ExplorerLoading = () => {
   const [showColdStartHint, setShowColdStartHint] = useState(false)

   useEffect(() => {
      const timer = setTimeout(() => setShowColdStartHint(true), 3000)
      return () => clearTimeout(timer)
   }, [])

   return (
      <Box position='relative' height='100%'>
         <Explorer loading
            content={Array
               .from({ length })
               .map((_, i) => <Folder loading key={i} />)
            }
         />
         {showColdStartHint && (
            <Box
               position='absolute'
               bottom={24}
               left={0}
               right={0}
               display='flex'
               justifyContent='center'
               px={2}
               sx={{ pointerEvents: 'none' }}
            >
               <Typography variant='caption' color='text.secondary' textAlign='center'>
                  Waking up demo server — first load can take up to a minute...
               </Typography>
            </Box>
         )}
      </Box>
   )
}

export const ExplorerWithFetchLoading = ({ queryRef }: { queryRef?: PreloadedQuery<ExplorerQuery> | null }) => (
   <Suspense
      fallback={<ExplorerLoading />}
   >
      {queryRef ? (
         <ExplorerWithError queryRef={queryRef} />
      ) : (
         <ExplorerLoading />
      )}
   </Suspense>
)