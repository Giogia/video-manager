import React from 'react'
import Box from '@mui/material/Box'
import { useDrop } from 'react-dnd'

import { Chip } from '.'
import { ChipProps } from './Chip.ui'
import { WithErrorProps } from './Chip.error'
import { DRAGGABLES } from '../../utils/drag'

export interface WithDropProps {
   /**
    * Action called on drop
    */
   action?: (...args: any[]) => void
}

/**
 * Component Wrapper for dropping on a chip
 */
export const ChipWithDrop = ({ action, ...props }: ChipProps & WithErrorProps & WithDropProps) => {

   const [{ isDragging, isOver }, drop] = useDrop(() => ({
      accept: DRAGGABLES,
      drop: item => {
         action?.(item)
      },
      collect: monitor => ({
         isDragging: DRAGGABLES.includes(monitor.getItemType() as string),
         isOver: !!monitor.isOver()
      })
   }), [action])

   return (
      <Box ref={drop}>
         <Chip
            {...props}
            disabled={!isDragging}
            sx={{
               ...props.sx,
               padding: 2.1,
               transform: isOver ? 'scale(1.1)' : 'none',
               color: isOver ? 'error.light' : 'default',
               backgroundColor: isDragging ? 'background.default' : 'transparent',
               transitionProperty: 'transform, background-color,  color',
               transitionDuration: '0.15s',
               transitionTimingFunction: 'ease-in-out'
            }}
         />
      </Box >
   )
}

ChipWithDrop.defaultProps = {
   ...Chip.defaultProps
}