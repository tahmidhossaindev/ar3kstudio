import crypto from 'node:crypto';

const ALLOWED_PREFIX = 'public/images/';
const MANIFEST_PATH = 'src/data/media.json';
// Collage photos used statically on ContactPage should stay in the repo even if hidden from galleries
const STATIC_PROTECTED_PATHS = new Set([
  'public/images/Potraits/IMG_4247.JPG',
  'public/images/Couples/IMG_3210.JPG',
  'public/images/Events/IMG_0343.JPG',
  'public/images/Couples/IMG_3393.JPG',
]);

function isValidAdminPassword(inputPassword) {
  const expected = process.env.ADMIN_PASSWORD || '';
  if (!expected || typeof inputPassword !== 'string') return false;
  const a = crypto.createHash('sha256').update(inputPassword).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

function isSafeImagePath(filePath) {
  if (typeof filePath !== 'string') return false;
  if (!filePath.startsWith(ALLOWED_PREFIX)) return false;
  if (filePath.includes('..') || filePath.includes('\\')) return false;
  return /^public\/images\/(Potraits|Couples|Events)\/[A-Za-z0-9._ -]+\.(jpe?g|png|webp)$/i.test(
    filePath
  );
}

async function githubRequest(endpoint, token, options = {}) {
  const res = await fetch(`https://api.github.com${endpoint}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { message: text };
  }

  if (!res.ok) {
    const err = new Error(data?.message || `GitHub API error (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const token = process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_REPO;
  const branch = process.env.GITHUB_BRANCH || 'main';
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminPassword || !token || !repo) {
    return res.status(500).json({
      error:
        'Missing server configuration. Set ADMIN_PASSWORD, GITHUB_TOKEN, and GITHUB_REPO in Vercel Environment Variables.',
    });
  }

  const body = req.body || {};
  if (!isValidAdminPassword(body.password)) {
    return res.status(401).json({ error: 'Incorrect admin password.' });
  }

  try {
    // 1. Verify password & load newest media.json straight from GitHub
    if (body.action === 'verify') {
      let remoteManifest = null;
      try {
        const fileData = await githubRequest(
          `/repos/${repo}/contents/${MANIFEST_PATH}?ref=${encodeURIComponent(branch)}`,
          token
        );
        if (fileData?.content) {
          remoteManifest = JSON.parse(
            Buffer.from(fileData.content, 'base64').toString('utf8')
          );
        }
      } catch (err) {
        if (err.status !== 404) throw err;
      }

      return res.status(200).json({
        ok: true,
        repo,
        branch,
        manifest: remoteManifest,
      });
    }

    // 2. Upload single optimized image bytes to GitHub Git Blob store
    if (body.action === 'upload') {
      const { path: filePath, contentBase64 } = body;
      if (!isSafeImagePath(filePath)) {
        return res.status(400).json({ error: `Invalid image path: ${filePath}` });
      }
      if (typeof contentBase64 !== 'string' || !contentBase64.length) {
        return res.status(400).json({ error: 'Missing image payload.' });
      }

      const blob = await githubRequest(`/repos/${repo}/git/blobs`, token, {
        method: 'POST',
        body: JSON.stringify({
          content: contentBase64,
          encoding: 'base64',
        }),
      });

      return res.status(200).json({ ok: true, path: filePath, sha: blob.sha });
    }

    // 3. Create one atomic Git commit with manifest + added blobs + deleted images
    if (body.action === 'publish') {
      const { manifest, uploads = [], deletions = [], commitMessage } = body;
      if (!manifest || !manifest.galleries || !manifest.covers || !manifest.carousel) {
        return res.status(400).json({ error: 'Invalid media manifest.' });
      }

      const refData = await githubRequest(
        `/repos/${repo}/git/ref/heads/${encodeURIComponent(branch)}`,
        token
      );
      const headSha = refData.object.sha;

      const commitData = await githubRequest(
        `/repos/${repo}/git/commits/${headSha}`,
        token
      );
      const baseTreeSha = commitData.tree.sha;

      // Inspect existing tree paths so deletions only remove tracked files
      const treeListing = await githubRequest(
        `/repos/${repo}/git/trees/${baseTreeSha}?recursive=1`,
        token
      );
      const existingPaths = new Set((treeListing.tree || []).map((t) => t.path));

      const manifestJson = `${JSON.stringify(manifest, null, 2)}\n`;
      const manifestBlob = await githubRequest(`/repos/${repo}/git/blobs`, token, {
        method: 'POST',
        body: JSON.stringify({
          content: manifestJson,
          encoding: 'utf-8',
        }),
      });

      const treeEntries = [
        {
          path: MANIFEST_PATH,
          mode: '100644',
          type: 'blob',
          sha: manifestBlob.sha,
        },
      ];

      for (const item of uploads) {
        if (!isSafeImagePath(item?.path) || typeof item?.sha !== 'string') {
          return res.status(400).json({ error: `Invalid upload entry: ${item?.path}` });
        }
        treeEntries.push({
          path: item.path,
          mode: '100644',
          type: 'blob',
          sha: item.sha,
        });
      }

      for (const delPath of deletions) {
        if (!isSafeImagePath(delPath)) continue;
        if (STATIC_PROTECTED_PATHS.has(delPath)) continue;
        if (existingPaths.has(delPath)) {
          treeEntries.push({
            path: delPath,
            mode: '100644',
            type: 'blob',
            sha: null,
          });
        }
      }

      const newTree = await githubRequest(`/repos/${repo}/git/trees`, token, {
        method: 'POST',
        body: JSON.stringify({
          base_tree: baseTreeSha,
          tree: treeEntries,
        }),
      });

      const safeSummary =
        typeof commitMessage === 'string' && commitMessage.trim()
          ? commitMessage.trim().slice(0, 120)
          : `Studio admin update (+${uploads.length}, -${deletions.length})`;

      const newCommit = await githubRequest(`/repos/${repo}/git/commits`, token, {
        method: 'POST',
        body: JSON.stringify({
          message: safeSummary,
          tree: newTree.sha,
          parents: [headSha],
        }),
      });

      await githubRequest(
        `/repos/${repo}/git/refs/heads/${encodeURIComponent(branch)}`,
        token,
        {
          method: 'PATCH',
          body: JSON.stringify({ sha: newCommit.sha }),
        }
      );

      return res.status(200).json({
        ok: true,
        commitSha: newCommit.sha,
        commitUrl: `https://github.com/${repo}/commit/${newCommit.sha}`,
      });
    }

    // 4. Optional deployment status poll after publishing
    if (body.action === 'deploy-status') {
      const { commitSha } = body;
      if (typeof commitSha !== 'string' || !commitSha) {
        return res.status(400).json({ error: 'Missing commitSha' });
      }
      const deployments = await githubRequest(
        `/repos/${repo}/deployments?sha=${encodeURIComponent(commitSha)}&per_page=1`,
        token
      );
      const deployment = deployments?.[0];
      if (!deployment) {
        return res.status(200).json({ state: 'pending' });
      }
      const statuses = await githubRequest(
        `/repos/${repo}/deployments/${deployment.id}/statuses?per_page=1`,
        token
      );
      const latest = statuses?.[0];
      return res.status(200).json({
        state: latest?.state || 'pending',
        targetUrl: latest?.target_url || latest?.environment_url || null,
      });
    }

    return res.status(400).json({ error: 'Unknown action.' });
  } catch (err) {
    return res.status(err.status || 500).json({
      error: err.message || 'Server error while communicating with GitHub.',
    });
  }
}
