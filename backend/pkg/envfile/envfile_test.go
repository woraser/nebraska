package envfile

import (
	"os"
	"path/filepath"
	"testing"

	"github.com/stretchr/testify/require"
)

func TestLoadOptionalDoesNotOverrideEnvironment(t *testing.T) {
	dir := t.TempDir()
	path := filepath.Join(dir, ".env")
	require.NoError(t, os.WriteFile(path, []byte(`
# comment
export FIRST=first
SECOND="second value"
THIRD='third # not comment'
FIRST=ignored
`), 0o600))

	t.Setenv("SECOND", "from-process")
	t.Setenv("FIRST", "")
	t.Setenv("THIRD", "")
	require.NoError(t, Load(path))

	require.Equal(t, "first", os.Getenv("FIRST"))
	require.Equal(t, "from-process", os.Getenv("SECOND"))
	require.Equal(t, "third # not comment", os.Getenv("THIRD"))
}

func TestUnquote(t *testing.T) {
	require.Equal(t, "", Unquote(""))
	require.Equal(t, "plain", Unquote("plain"))
	require.Equal(t, "quoted", Unquote(`"quoted"`))
	require.Equal(t, "single", Unquote("'single'"))
	require.Equal(t, "value", Unquote("value # comment"))
}
