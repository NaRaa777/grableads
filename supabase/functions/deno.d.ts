/** Types minimaux pour l’IDE — le runtime réel est Deno (Supabase Edge Functions). */
declare namespace Deno {
  function serve(
    handler: (request: Request) => Response | Promise<Response>,
  ): void

  namespace env {
    function get(key: string): string | undefined
  }
}

declare module 'jsr:@supabase/functions-js/edge-runtime.d.ts' {
  export {}
}
