import { methodNotAllowedResponse, readOnlyOptionsResponse } from '@/lib/api-problem'
import { serverCardResponse } from '@/lib/ax-catalog'

export const revalidate = 3600

function read(request: Request, method: 'GET' | 'HEAD') {
  return serverCardResponse(method, request.headers.get('if-none-match'))
}

export function GET(request: Request) {
  return read(request, 'GET')
}

export function HEAD(request: Request) {
  return read(request, 'HEAD')
}

function methodNotAllowed(request: Request): Response {
  return methodNotAllowedResponse(request.method, new URL(request.url).pathname)
}

export const POST = methodNotAllowed
export const PUT = methodNotAllowed
export const PATCH = methodNotAllowed
export const DELETE = methodNotAllowed

export function OPTIONS() {
  const response = readOnlyOptionsResponse()
  response.headers.set('Access-Control-Allow-Headers', 'Accept, Content-Type, If-None-Match')
  return response
}
