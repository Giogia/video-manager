import React, { useRef } from 'react'

import { Button } from '.'
import { ButtonProps } from './Button.ui'
import { WithErrorProps } from './Button.error'
import { MAX_UPLOAD_SIZE_MB } from '../../utils/config'

export interface UploadButtonProps extends ButtonProps, WithErrorProps {
   /**
    * Optional callback invoked when a selected file fails client-side validation
    */
   onValidationError?: (message: string) => void
}

/**
 * Upload file logic
 */
const handleChange = (
   action: ButtonProps['action'],
   onValidationError?: (message: string) => void
) =>
   async (event: React.ChangeEvent<HTMLInputElement>) => {

      const files = event.target.files
      const file = files && files.length > 0 ? files[0] : null

      // Reset input so selecting the same filename again triggers onChange.
      event.target.value = ''

      if (!file || !action) return

      if (!file.type?.startsWith('video/')) {
         onValidationError?.('Only video files can be uploaded.')
         return
      }

      if (file.size > MAX_UPLOAD_SIZE_MB * 1024 * 1024) {
         onValidationError?.(`Video exceeds the ${MAX_UPLOAD_SIZE_MB} MB demo limit.`)
         return
      }

      action(file)
   }

/**
 * Component Wrapper for uploading files
 */
export const UploadButton = ({ action, onValidationError, ...props }: UploadButtonProps) => {

   const inputRef = useRef<HTMLInputElement | null>(null)

   return (
      <>
         <input
            accept={'video/*'}
            onChange={handleChange(action, onValidationError)}
            ref={inputRef}
            type="file"
            style={{ display: 'none' }}
         />
         <Button {...props}
            action={() => inputRef.current?.click()}
         />
      </>
   )
}

UploadButton.defaultProps = {
   ...Button.defaultProps
}