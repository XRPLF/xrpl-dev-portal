// Temporary build-order probe for a preview build. Don't merge.

import { useThemeHooks } from '@redocly/theme/core/hooks'

const GENERATED_FILE = '@theme/data/build-probe.generated.json'

export function BuildProbe() {
  const { usePageSharedData } = useThemeHooks()
  const data = usePageSharedData('build-probe') as { stamp?: string } | undefined
  return <p data-build-probe>BUILD-PROBE-HTML shared data stamp: {data?.stamp ?? 'MISSING'}</p>
}

export function buildProbeForLlms() {
  const now = new Date().toISOString()
  console.log(`[build-probe] renderForLlms ${now}`)
  const proc = (globalThis as any).process
  const fs = proc?.getBuiltinModule?.('fs')
  let file = 'NO-FS'
  if (fs) {
    try {
      file = fs.readFileSync(`${proc.cwd()}/${GENERATED_FILE}`, 'utf8').trim()
    } catch (e: any) {
      file = `MISSING (${e?.code ?? e?.message})`
    }
  }
  return `BUILD-PROBE-MD renderForLlms at ${now}; generated file: ${file}`
}
