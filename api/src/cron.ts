import { runAllBackups } from './backup'

export function startCron() {
  // First run 1 minute after startup, then every 24 hours
  setTimeout(async () => {
    console.log('[backup] starting daily backup run')
    try {
      await runAllBackups()
      console.log('[backup] daily run completed')
    } catch (err: any) {
      console.error('[backup] daily run error:', err.message)
    }
    setInterval(async () => {
      console.log('[backup] starting daily backup run')
      try {
        await runAllBackups()
        console.log('[backup] daily run completed')
      } catch (err: any) {
        console.error('[backup] daily run error:', err.message)
      }
    }, 24 * 60 * 60 * 1000)
  }, 60_000)
  console.log('Daily backup cron scheduled')
}
