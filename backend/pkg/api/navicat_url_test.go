package api

import (
	"testing"

	"github.com/stretchr/testify/require"
)

func TestNormalizeNavicatDBURL(t *testing.T) {
	t.Run("uses Navicat initial database", func(t *testing.T) {
		rawURL := "navicat://conn.pgsql?Conn.Host=10.111.197.31&Conn.InitialDatabase=postgres&Conn.Name=mac_mini_pg_your_password&Conn.Port=5432&Conn.UseHTTP=false&Conn.UseSSH=false&Conn.UseSSL=false&Conn.UseSocketFile=false&Conn.Username=postgres"

		url, err := normalizeNavicatDBURL(rawURL)
		require.NoError(t, err)
		require.Equal(
			t,
			"postgres://postgres:@10.111.197.31:5432/postgres?sslmode=disable&connect_timeout=10",
			url,
		)
	})

	t.Run("falls back to Conn.Database", func(t *testing.T) {
		t.Setenv("NEBRASKA_DB_PASSWORD", "secret")
		rawURL := "navicat://conn.pgsql?Conn.Database=nebraska&Conn.Host=example.internal&Conn.Password=from-uri&Conn.Port=5433&Conn.UseSSL=true&Conn.Username=app"

		url, err := normalizeNavicatDBURL(rawURL)
		require.NoError(t, err)
		require.Equal(
			t,
			"postgres://app:from-uri@example.internal:5433/nebraska?sslmode=require&connect_timeout=10",
			url,
		)
	})
}
