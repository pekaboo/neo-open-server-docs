---
title: GitHub Storage
description: Use a GitHub repository as storage for small public assets with branch creation, URL templates, and secret-scan protection.
---
# GitHub Storage

GitHub storage stores files as commits in a repository. It is intended for small public assets — documentation images, diagrams, site media, and other version-controlled files — rather than large binaries or private user uploads.

## When to choose it

Choose GitHub when you want:

- every object to have Git history;
- a public repository as the source of truth;
- CDN-backed public URLs through GitHub Pages, jsDelivr, or Statically;
- simple distribution for documentation and marketing assets.

Do not use it for private user files, large media, frequently overwritten objects, or data with compliance requirements. Use S3-compatible storage or Cloudinary instead.

## Configure the connection

Open **Storage**, create a configuration, and choose GitHub.

| Field | Guidance |
|---|---|
| Name | Human-readable label |
| Slug | Stable identifier used in the public storage URL |
| Owner | GitHub user or organization |
| Repository | Target repository name |
| Branch | Upload branch; created from the default branch if missing |
| Base path | Optional repository prefix |
| Token | Fine-grained GitHub token stored as the secret |
| URL template | Public URL pattern |
| Public URL override | Optional custom public base URL |
| Anonymous access | Whether unauthenticated Neo reads are allowed |
| Anonymous write | Whether unauthenticated Neo writes are allowed |

During provisioning, Neo verifies repository access. If the repository does not exist and the token has permission, Neo creates a public repository and initializes it. If the configured branch does not exist, Neo creates it from the repository’s default branch. Review these behaviors carefully before granting an organization token.

## URL templates

| Template | Result |
|---|---|
| `raw.githubusercontent.com` | Raw GitHub object URL |
| `github.com/raw` | GitHub `/raw` redirect URL |
| GitHub Pages | `<owner>.github.io/<repo>/<key>` |
| jsDelivr | `cdn.jsdelivr.net/gh/<owner>/<repo>@<branch>/<key>` |
| Statically | `cdn.statically.io/gh/...` |

GitHub Pages may require the project to be configured for Pages and may lag immediately after a commit. CDN templates may also cache temporarily. **Public URL override** takes precedence when you need a custom domain or another delivery layer.

## Content and security boundaries

GitHub storage is for public assets. GitHub secret protection is not bypassed. If GitHub rejects an upload because it detects a credential, Neo returns a validation failure and the file is not published.

The token should only have access to the intended repository and should permit repository contents, branch creation, and repository creation only when those provisioning behaviors are intentional. Prefer one token per Neo configuration so it can be revoked without affecting other automation.

## Doctor and maintenance

Storage Doctor checks:

1. repository and branch access;
2. probe upload through the GitHub Contents API;
3. public readability and exact bytes at the generated URL;
4. probe deletion through a subsequent commit.

If public URL checking fails while provider access succeeds, verify branch publication, Pages configuration, CDN cache behavior, and the selected URL template.

## Checklist

- [ ] Files are suitable for a public repository.
- [ ] The token has the narrowest viable repository permissions.
- [ ] Automatic repository creation is intentional.
- [ ] The branch and base path isolate Neo uploads.
- [ ] The selected URL template is publicly reachable.
- [ ] Anonymous write remains disabled unless intentionally public.

For shared permissions and quotas, see [Object Storage](/storage/overview). For API routes, see [Storage API](/api/storage).
