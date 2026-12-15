package admin

import (
	"crypto/sha1"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"fmt"
	"io"
	"mime/multipart"
	"net/http"
	"net/url"
	"os"
	"path/filepath"
	"regexp"
	"strconv"
	"strings"

	"github.com/labstack/echo/v4"

	"github.com/flatcar/nebraska/backend/pkg/codegen"
	"github.com/flatcar/nebraska/backend/pkg/handler/internal/shared"
)

const maxUploadFilenameLength = 240

var versionPattern = regexp.MustCompile(`\d+\.\d+\.\d+`)

// UploadPackage stores a manually uploaded package in the configured upload
// directory, calculates the metadata needed by the package form, and exposes
// the file through the /packages static route.
func (h *Handler) UploadPackage(ctx echo.Context, appIDorProductID string) error {
	l := shared.LoggerWithUsername(l, ctx)

	if _, err := h.admin.GetAppID(appIDorProductID); err != nil {
		return shared.AppNotFoundResponse(ctx, appIDorProductID)
	}

	fileHeader, err := getUploadFile(ctx)
	if err != nil {
		return ctx.JSON(http.StatusBadRequest, map[string]string{
			"message": err.Error(),
		})
	}

	filename, err := sanitizeUploadFilename(fileHeader.Filename)
	if err != nil {
		return ctx.JSON(http.StatusBadRequest, map[string]string{"message": err.Error()})
	}

	destination, file, err := createUploadFile(h.conf.PackageUploadPath, filename)
	if err != nil {
		l.Error().Err(err).Str("filename", filename).Msg("uploadPackage - creating file")
		return ctx.NoContent(http.StatusInternalServerError)
	}
	defer file.Close()

	hashSHA1 := sha1.New()
	hashSHA256 := sha256.New()
	uploaded, err := fileHeader.Open()
	if err != nil {
		_ = os.Remove(destination)
		l.Error().Err(err).Str("filename", destination).Msg("uploadPackage - opening multipart file")
		return ctx.NoContent(http.StatusInternalServerError)
	}
	defer uploaded.Close()

	written, err := io.Copy(file, io.TeeReader(uploaded, io.MultiWriter(hashSHA1, hashSHA256)))
	if err != nil {
		_ = os.Remove(destination)
		l.Error().Err(err).Str("filename", destination).Msg("uploadPackage - writing file")
		return ctx.NoContent(http.StatusInternalServerError)
	}
	if written == 0 {
		_ = os.Remove(destination)
		return ctx.JSON(http.StatusBadRequest, map[string]string{"message": "package file is empty"})
	}
	if err = file.Close(); err != nil {
		_ = os.Remove(destination)
		l.Error().Err(err).Str("filename", destination).Msg("uploadPackage - closing file")
		return ctx.NoContent(http.StatusInternalServerError)
	}

	version := ctx.FormValue("version")
	if version == "" {
		version = extractVersion(filename)
	}

	response := codegen.PackageUploadResponse{
		Filename: filepath.Base(destination),
		Size:     strconv.FormatInt(written, 10),
		Hash:     base64.StdEncoding.EncodeToString(hashSHA1.Sum(nil)),
		Sha256:   hex.EncodeToString(hashSHA256.Sum(nil)),
		Url:      h.packageUploadBaseURL(ctx),
		Version:  version,
	}

	l.Info().Str("filename", response.Filename).Str("appIDorProductID", appIDorProductID).Msg("uploadPackage - successfully uploaded package")
	return ctx.JSON(http.StatusCreated, response)
}

func getUploadFile(ctx echo.Context) (*multipart.FileHeader, error) {
	fileHeader, err := ctx.FormFile("file")
	if err != nil {
		return nil, fmt.Errorf("a package file is required")
	}
	if fileHeader.Size == 0 {
		return nil, fmt.Errorf("package file is empty")
	}
	return fileHeader, nil
}

func sanitizeUploadFilename(original string) (string, error) {
	// Browser upload values use forward slashes, but normalize both separators
	// so a malicious client cannot make filepath.Base keep a nested component.
	name := filepath.Base(strings.ReplaceAll(original, "\\", "/"))
	name = strings.TrimSpace(name)
	if name == "" || name == "." || name == ".." || strings.ContainsAny(name, "\\/") {
		return "", fmt.Errorf("invalid package filename")
	}
	if len(name) > maxUploadFilenameLength {
		return "", fmt.Errorf("package filename must be at most %d bytes", maxUploadFilenameLength)
	}
	return name, nil
}

func createUploadFile(dir, filename string) (string, *os.File, error) {
	destination := filepath.Join(dir, filename)
	for attempt := 1; ; attempt++ {
		file, err := os.OpenFile(destination, os.O_WRONLY|os.O_CREATE|os.O_EXCL, 0644)
		if err == nil {
			return destination, file, nil
		}
		if !os.IsExist(err) {
			return "", nil, err
		}
		if attempt > 1000 {
			return "", nil, fmt.Errorf("could not find an unused package filename")
		}
		destination = collisionFilename(dir, filename, attempt)
	}
}

func collisionFilename(dir, filename string, attempt int) string {
	extension := filepath.Ext(filename)
	stem := strings.TrimSuffix(filename, extension)
	return filepath.Join(dir, fmt.Sprintf("%s-%d%s", stem, attempt, extension))
}

func (h *Handler) packageUploadBaseURL(ctx echo.Context) string {
	base := strings.TrimSuffix(h.conf.NebraskaURL, "/")
	if base == "" || !hasURLSchemeAndHost(base) {
		scheme := ctx.Scheme()
		host := ctx.Request().Host
		if host != "" {
			base = scheme + "://" + host
		}
	}
	return base + "/packages/"
}

// hasURLSchemeAndHost avoids returning URLs such as "localhost:8000" from
// nebraska-url; JavaScript URL validation requires an explicit scheme.
func hasURLSchemeAndHost(value string) bool {
	parsed, err := url.Parse(value)
	return err == nil && parsed.Scheme != "" && parsed.Host != ""
}

func extractVersion(filename string) string {
	return versionPattern.FindString(filename)
}
