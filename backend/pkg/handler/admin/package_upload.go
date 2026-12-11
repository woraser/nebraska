package admin

import (
	"crypto/sha1"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"path/filepath"
	"regexp"
	"strconv"
	"strings"

	"github.com/labstack/echo/v4"

	"github.com/flatcar/nebraska/backend/pkg/api/types"
	"github.com/flatcar/nebraska/backend/pkg/codegen"
	"github.com/flatcar/nebraska/backend/pkg/handler/internal/shared"
)

const packageUploadMaxBytes int64 = 2 << 30

var packageVersionRegexp = regexp.MustCompile(
	`(?:^|[^0-9])v?([0-9]+\.[0-9]+\.[0-9]+)`,
)

// UploadPackage stores a manually uploaded package in the configured packages
// upload directory and returns metadata that can prefill the package form.
func (h *Handler) UploadPackage(ctx echo.Context, appIDorProductID string) error {
	l := shared.LoggerWithUsername(l, ctx)

	if _, err := h.admin.GetAppID(appIDorProductID); err != nil {
		return shared.AppNotFoundResponse(ctx, appIDorProductID)
	}

	if h.conf.PackagesUploadPath == "" {
		return echo.NewHTTPError(
			http.StatusInternalServerError,
			"package upload is not configured; set -packages-upload-path or NEBRASKA_PACKAGES_UPLOAD_PATH",
		)
	}
	if err := os.MkdirAll(h.conf.PackagesUploadPath, 0o755); err != nil {
		return echo.NewHTTPError(http.StatusInternalServerError, "could not create package upload directory")
	}

	ctx.Request().Body = http.MaxBytesReader(ctx.Response(), ctx.Request().Body, packageUploadMaxBytes)
	fileHeader, err := ctx.FormFile("file")
	if err != nil {
		l.Debug().Err(err).Msg("uploadPackage - reading multipart file")

		var maxBytesError *http.MaxBytesError
		if errors.As(err, &maxBytesError) {
			return echo.NewHTTPError(http.StatusRequestEntityTooLarge, "package exceeds the upload size limit")
		}
		return echo.NewHTTPError(http.StatusBadRequest, "a package file is required")
	}
	if fileHeader.Size <= 0 {
		return echo.NewHTTPError(http.StatusBadRequest, "the package file is empty")
	}

	src, err := fileHeader.Open()
	if err != nil {
		return echo.NewHTTPError(http.StatusBadRequest, "could not read the package file")
	}
	defer func() { _ = src.Close() }()

	originalName := sanitizePackageFilename(fileHeader.Filename)
	if originalName == "" {
		originalName = "package.bin"
	}

	sha1Hasher := sha1.New()
	sha256Hasher := sha256.New()
	tmpFile, err := os.CreateTemp(h.conf.PackagesUploadPath, ".upload-*")
	if err != nil {
		return echo.NewHTTPError(http.StatusInternalServerError, "could not create the package file")
	}
	defer func() { _ = os.Remove(tmpFile.Name()) }()

	written, err := io.Copy(io.MultiWriter(tmpFile, sha1Hasher, sha256Hasher), src)
	if err != nil {
		_ = tmpFile.Close()
		return echo.NewHTTPError(http.StatusBadRequest, "could not read the package file")
	}
	if err := tmpFile.Close(); err != nil {
		return echo.NewHTTPError(http.StatusInternalServerError, "could not save the package file")
	}
	if written <= 0 {
		return echo.NewHTTPError(http.StatusBadRequest, "the package file is empty")
	}

	sha1Sum := sha1Hasher.Sum(nil)
	sha256Sum := sha256Hasher.Sum(nil)
	sha256Hex := hex.EncodeToString(sha256Sum)
	storedName := fmt.Sprintf("%s-%s", sha256Hex[:12], originalName)
	storedPath := filepath.Join(h.conf.PackagesUploadPath, storedName)
	if err := os.Rename(tmpFile.Name(), storedPath); err != nil {
		return echo.NewHTTPError(http.StatusInternalServerError, "could not save the package file")
	}

	packageURL := strings.TrimSuffix(h.conf.NebraskaURL, "/") + "/packages/" + url.PathEscape(storedName)
	metadata := codegen.UploadedPackageMetadata{
		Filename:       originalName,
		StoredFilename: storedName,
		Url:            packageURL,
		Size:           strconv.FormatInt(written, 10),
		Sha1Hash:       base64.StdEncoding.EncodeToString(sha1Sum),
		Sha256Base64:   base64.StdEncoding.EncodeToString(sha256Sum),
		Sha256Hex:      sha256Hex,
		Version:        detectPackageVersion(originalName),
		Arch:           int(detectPackageArch(originalName)),
		Type:           detectPackageType(originalName),
	}

	l.Info().Str("storedFilename", storedName).Int64("size", written).Msg("uploadPackage - successfully stored package file")
	return ctx.JSON(http.StatusOK, metadata)
}

func sanitizePackageFilename(filename string) string {
	cleaned := filepath.Base(strings.TrimSpace(filename))
	cleaned = strings.Map(func(r rune) rune {
		switch {
		case r >= 'a' && r <= 'z', r >= 'A' && r <= 'Z', r >= '0' && r <= '9':
			return r
		case r == '.', r == '-', r == '_':
			return r
		default:
			return '_'
		}
	}, cleaned)

	cleaned = strings.TrimLeft(cleaned, ".")
	cleaned = strings.Trim(cleaned, "-_")
	if cleaned == "" {
		return ""
	}
	if len(cleaned) > 150 {
		extension := filepath.Ext(cleaned)
		if len(extension) > 30 {
			extension = ""
		}
		nameLength := 150 - len(extension)
		cleaned = cleaned[:nameLength] + extension
	}
	return cleaned
}

func detectPackageVersion(filename string) string {
	matches := packageVersionRegexp.FindStringSubmatch(filename)
	if len(matches) < 2 {
		return ""
	}
	return matches[1]
}

func detectPackageArch(filename string) types.Arch {
	lower := strings.ToLower(filename)
	switch {
	case strings.Contains(lower, "amd64"), strings.Contains(lower, "x86_64"), strings.Contains(lower, "x64"):
		return types.ArchAMD64
	case strings.Contains(lower, "aarch64"), strings.Contains(lower, "arm64"), strings.Contains(lower, "arm"):
		return types.ArchAArch64
	case strings.Contains(lower, "x86"), strings.Contains(lower, "i386"), strings.Contains(lower, "i686"):
		return types.ArchX86
	default:
		return types.ArchAll
	}
}

func detectPackageType(filename string) int {
	lower := strings.ToLower(filename)
	if strings.HasSuffix(lower, "update.gz") || strings.Contains(lower, "flatcar") {
		return types.PkgTypeFlatcar
	}
	return types.PkgTypeOther
}
