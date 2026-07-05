import { Router } from 'express'
import { adminPool } from '../db'
import { runBackup, getR2SignedUrl } from '../backup'

const router = Router({ mergeParams: true })

// GET /projects/:projectId/backups — list backups
router.get('/', async (req: any, res) => {
  const { projectId } = req.params

  const { rows: projectRows } = await adminPool.query(
    `SELECT id FROM _dbforge.projects WHERE id = $1 AND user_id = $2`,
    [projectId, req.userId]
  )
  if (!projectRows.length) {
    res.status(404).json({ error: 'Project not found' })
    return
  }

  const { rows } = await adminPool.query(
    `SELECT id, status, size_bytes, created_at, error_message
     FROM _dbforge.backups
     WHERE project_id = $1
     ORDER BY created_at DESC
     LIMIT 20`,
    [projectId]
  )
  res.json({ backups: rows })
})

// POST /projects/:projectId/backups — trigger manual backup
router.post('/', async (req: any, res) => {
  const { projectId } = req.params

  const { rows } = await adminPool.query(
    `SELECT id, schema_name FROM _dbforge.projects WHERE id = $1 AND user_id = $2`,
    [projectId, req.userId]
  )
  if (!rows.length) {
    res.status(404).json({ error: 'Project not found' })
    return
  }

  const { schema_name: schemaName } = rows[0]

  // Fire and forget
  runBackup(projectId, req.userId, schemaName).catch(err => {
    console.error(`[backup] manual backup failed for project=${projectId}:`, err.message)
  })

  res.status(202).json({ message: 'Backup started' })
})

// GET /projects/:projectId/backups/:backupId/download — get signed download URL
router.get('/:backupId/download', async (req: any, res) => {
  const { projectId, backupId } = req.params

  const { rows } = await adminPool.query(
    `SELECT b.r2_key, b.status
     FROM _dbforge.backups b
     JOIN _dbforge.projects p ON p.id = b.project_id
     WHERE b.id = $1 AND b.project_id = $2 AND p.user_id = $3`,
    [backupId, projectId, req.userId]
  )
  if (!rows.length) {
    res.status(404).json({ error: 'Backup not found' })
    return
  }

  const backup = rows[0]
  if (backup.status !== 'completed') {
    res.status(409).json({ error: `Backup is not ready (status: ${backup.status})` })
    return
  }

  try {
    const url = await getR2SignedUrl(backup.r2_key)
    res.json({ url })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

export default router
