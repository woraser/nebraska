package admin

import (
	"testing"

	"github.com/stretchr/testify/require"

	"github.com/flatcar/nebraska/backend/pkg/api/types"
)

func TestPackageMetadataDetection(t *testing.T) {
	tests := []struct {
		name         string
		filename     string
		wantFilename string
		wantVersion  string
		wantArch     types.Arch
		wantType     int
	}{
		{
			name:         "flatcar update",
			filename:     "flatcar_update-1.2.3-amd64.gz",
			wantFilename: "flatcar_update-1.2.3-amd64.gz",
			wantVersion:  "1.2.3",
			wantArch:     types.ArchAMD64,
			wantType:     types.PkgTypeFlatcar,
		},
		{
			name:         "generic aarch64 package",
			filename:     "app-2.0.0+aarch64.tar.gz",
			wantFilename: "app-2.0.0_aarch64.tar.gz",
			wantVersion:  "2.0.0",
			wantArch:     types.ArchAArch64,
			wantType:     types.PkgTypeOther,
		},
		{
			name:         "unsafe filename is sanitized",
			filename:     "../my release/app!.bin",
			wantFilename: "app_.bin",
			wantVersion:  "",
			wantArch:     types.ArchAll,
			wantType:     types.PkgTypeOther,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			require.Equal(t, tt.wantFilename, sanitizePackageFilename(tt.filename))
			require.Equal(t, tt.wantVersion, detectPackageVersion(tt.wantFilename))
			require.Equal(t, tt.wantArch, detectPackageArch(tt.wantFilename))
			require.Equal(t, tt.wantType, detectPackageType(tt.wantFilename))
		})
	}
}
