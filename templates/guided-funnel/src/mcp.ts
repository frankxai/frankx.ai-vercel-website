import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'

import { loadFunnel } from './config.js'
import { createServer } from './server.js'

await createServer(loadFunnel(process.argv[2])).connect(new StdioServerTransport())
