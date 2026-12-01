// proxy.ts imports `next/server` the way the bundler resolves it. Plain node needs the file extension.
export async function resolve(specifier, context, nextResolve) {
  if (specifier === 'next/server') return nextResolve('next/server.js', context)
  return nextResolve(specifier, context)
}
