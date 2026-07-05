import { execFile } from 'child_process'
import { promisify } from 'util'
import { createGzip } from 'zlib'
import { pipeline } from 'stream/promises'
import { Readable } from 'stream'
import crypto from 'crypto'
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import { adminPool } from './db'

const execFileAsync = promisify(execFile)

function getS3Client(): S3Client {
  return new S3Client({
    region: 'auto',
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID!,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
    },
  })
}

export async function uploadToR2(key: string, data: Buffer): Promise<void> {
  const s3 = getS3Client()
  await s3.send(new PutObjectCommand({
    Bucket: 'basely-backups',
    Key: key,
    Body: data,
    ContentType: 'application/gzip',
  }))
}

export async function getR2SignedUrl(key: string): Promise<string> {
  const s3 = getS3Client()
  const command = new GetObjectCommand({ Bucket: 'basely-backups', Key: key })
  return getSignedUrl(s3, command, { expiresIn: 3600 })
}

async function gzip(input: Buffer): Promise<Buffer> {
  const chunks: Buffer[] = []
  const gz = createGzip()
  await pipeline(
    Readable.from(input),
    gz,
    async function* (source) {
      for await (const chunk of source) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
      }
    }
  )
  return Buffer.concat(chunks)
}

export async function runBackup(projectId: string, userId: number, schemaName: string): Promise<void> {
  const backupId = `bkp_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`
  const r2Key = `backups/${userId}/${projectId}/${backupId}.sql.gz`

  await adminPool.query(
    `INSERT INTO _dbforge.backups (id, project_id, user_id, r2_key, status) VALUES ($1, $2, $3, $4, 'pending')`,
    [backupId, projectId, userId, r2Key]
  )

  try {
    const { stdout } = await execFileAsync('pg_dump', [
      '--no-owner',
      '--no-acl',
      '--schema', schemaName,
      process.env.DATABASE_URL!,
    ], { maxBuffer: 50 * 1024 * 1024 })

    const rawBuffer = Buffer.from(stdout, 'utf8')
    const compressed = await gzip(rawBuffer)

    await uploadToR2(r2Key, compressed)

    await adminPool.query(
      `UPDATE _dbforge.backups SET status='completed', size_bytes=$1 WHERE id=$2`,
      [compressed.byteLength, backupId]
    )
  } catch (err: any) {
    await adminPool.query(
      `UPDATE _dbforge.backups SET status='failed', error_message=$1 WHERE id=$2`,
      [err.message, backupId]
    )
    throw err
  }
}

export async function runAllBackups(): Promise<void> {
  const { rows } = await adminPool.query<{ id: string; schema_name: string; user_id: number }>(
    `SELECT id, schema_name, user_id FROM _dbforge.projects`
  )

  // Process in batches of 5 for parallelism
  const batchSize = 5
  for (let i = 0; i < rows.length; i += batchSize) {
    const batch = rows.slice(i, i + batchSize)
    const results = await Promise.allSettled(
      batch.map(p => runBackup(p.id, p.user_id, p.schema_name))
    )
    results.forEach((result, idx) => {
      const project = batch[idx]
      if (result.status === 'fulfilled') {
        console.log(`[backup] project=${project.id} completed`)
      } else {
        console.error(`[backup] project=${project.id} failed:`, result.reason?.message ?? result.reason)
      }
    })
  }
}
