# Manual package upload

The package creation form supports uploading a package file directly.

## Backend configuration

Nebraska stores uploaded files in the directory configured by
`-packages-upload-path` (or `NEBRASKA_PACKAGES_UPLOAD_PATH`). When no path is
configured, it defaults to `$TMPDIR/nebraska-packages`. The same directory is
served publicly at:

```
/packages/<stored-filename>
```

Use a persistent volume in production and prefer an external-facing
`-nebraska-url` so package URLs returned to clients are absolute.

## Endpoint

```
POST /api/apps/{appIDorProductID}/packages/upload
Content-Type: multipart/form-data

file=@path/to/package.tar.gz
```

The endpoint requires admin access and returns:

```json
{
  "filename": "app-1.2.3-amd64.tar.gz",
  "stored_filename": "7e1b...-app-1.2.3-amd64.tar.gz",
  "url": "https://nebraska.example.com/packages/7e1b...-app-1.2.3-amd64.tar.gz",
  "size": "123456",
  "sha1_hash": "base64 SHA-1",
  "sha256_base64": "base64 SHA-256",
  "sha256_hex": "hex SHA-256",
  "version": "1.2.3",
  "arch": 1,
  "type": 4
}
```

The web UI uses this response to prefill the package URL, filename, size, SHA-1
hash, Flatcar SHA-256 hash, and detected version, architecture, and package type.
The user can review these values before saving the package record.
