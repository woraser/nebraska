package admin

import (
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"testing"

	"github.com/labstack/echo/v4"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"github.com/flatcar/nebraska/backend/pkg/config"
)

func TestMain(m *testing.M) {
	if os.Getenv("NEBRASKA_SKIP_TESTS") != "" {
		return
	}
	os.Exit(m.Run())
}

func TestSanitizeUploadFilenameRejectsPathTraversal(t *testing.T) {
	tests := []struct {
		name     string
		filename string
		expected string
		wantErr  bool
	}{
		{name: "plain", filename: "flatcar-1.2.3.gz", expected: "flatcar-1.2.3.gz"},
		{name: "nested", filename: "../evil.txt", expected: "evil.txt"},
		{name: "windows nested", filename: "C:\\tmp\\evil.txt", expected: "evil.txt"},
		{name: "dot", filename: ".", wantErr: true},
		{name: "empty", filename: "", wantErr: true},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := sanitizeUploadFilename(tt.filename)
			if tt.wantErr {
				assert.Error(t, err)
				return
			}
			require.NoError(t, err)
			assert.Equal(t, tt.expected, got)
		})
	}
}

func TestExtractVersion(t *testing.T) {
	tests := []struct {
		filename string
		expected string
	}{
		{filename: "flatcar_production_amd64-4162.0.0.gz", expected: "4162.0.0"},
		{filename: "my-package-1.2.3.tar.gz", expected: "1.2.3"},
		{filename: "my-package-1.2.3-beta.1.zip", expected: "1.2.3"},
		{filename: "no-version.bin", expected: ""},
	}

	for _, tt := range tests {
		t.Run(tt.filename, func(t *testing.T) {
			assert.Equal(t, tt.expected, extractVersion(tt.filename))
		})
	}
}

func TestCreateUploadFileUsesUniqueNames(t *testing.T) {
	dir := t.TempDir()

	original := filepath.Join(dir, "package.gz")
	require.NoError(t, os.WriteFile(original, []byte("original"), 0644))

	destination, file, err := createUploadFile(dir, "package.gz")
	require.NoError(t, err)
	require.NoError(t, file.Close())

	assert.Equal(t, filepath.Join(dir, "package-1.gz"), destination)
}

func TestPackageUploadBaseURL(t *testing.T) {
	handler := &Handler{conf: &config.Config{NebraskaURL: "http://nebraska:8000/"}}
	e := echo.New()
	req := httptest.NewRequest(http.MethodPost, "/api/apps/app-id/packages/upload", nil)
	ctx := e.NewContext(req, httptest.NewRecorder())

	assert.Equal(t, "http://nebraska:8000/packages/", handler.packageUploadBaseURL(ctx))

	handler.conf.NebraskaURL = ""
	assert.Equal(t, "http://example.com/packages/", handler.packageUploadBaseURL(ctx))

	handler.conf.NebraskaURL = "localhost:8000"
	assert.Equal(t, "http://example.com/packages/", handler.packageUploadBaseURL(ctx))
}
