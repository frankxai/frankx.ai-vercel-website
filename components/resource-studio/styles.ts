/** Class strings shared by server and client components. */
export const FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e9d8b4] focus-visible:ring-offset-2 focus-visible:ring-offset-void'
export const PRIMARY = `inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#e9d8b4] px-7 text-base font-semibold text-[#171915] transition-colors hover:bg-[#f5ead0] disabled:cursor-wait disabled:opacity-70 motion-reduce:transition-none ${FOCUS}`
export const QUIET = `inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/15 px-5 text-sm font-medium text-white/85 transition-colors hover:border-white/35 hover:text-white motion-reduce:transition-none ${FOCUS}`
export const PAPER = 'rounded-[2rem] bg-[#f3efe6] p-6 text-[#171915] sm:p-9 print:rounded-none print:p-0'
export const PAPER_FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171915] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f3efe6]'
export const PAPER_LINK = `rounded underline decoration-[#171915]/40 underline-offset-4 hover:decoration-[#171915] ${PAPER_FOCUS}`
