import env from 'react-dotenv'

export const SERVER_URL = (
   process.env.REACT_APP_SERVER_URL ||
   env?.SERVER_URL ||
   'http://localhost:4000'
).replace(/\/+$/, '')

export const MAX_UPLOAD_SIZE_MB = Number(process.env.REACT_APP_MAX_FILE_SIZE_MB || 10)
