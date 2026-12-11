// Package envfile loads an optional development .env file. Values already
// present in the process environment always win, so production configuration
// is not accidentally overridden by a checked-out development file.
package envfile

import (
	"bufio"
	"fmt"
	"os"
	"path/filepath"
	"strings"
)

// LoadAuto loads the first existing development .env file. It intentionally has
// no effect when no .env file exists (for example, in a container image).
func LoadAuto() error {
	candidates := []string{
		".env",
		filepath.Join("backend", ".env"),
		filepath.Join("..", "backend", ".env"),
	}

	if executable, err := os.Executable(); err == nil {
		exeDir := filepath.Dir(executable)
		candidates = append(candidates,
			filepath.Join(exeDir, ".env"),
			filepath.Join(exeDir, "..", ".env"),
			filepath.Join(exeDir, "..", "backend", ".env"),
		)
	}

	for _, path := range candidates {
		if info, err := os.Stat(path); err == nil && !info.IsDir() {
			return Load(path)
		}
	}
	return nil
}

// Load reads KEY=VALUE lines and exports keys that are not already set.
func Load(path string) error {
	file, err := os.Open(path)
	if err != nil {
		return fmt.Errorf("opening env file %s: %w", path, err)
	}
	defer func() { _ = file.Close() }()

	scanner := bufio.NewScanner(file)
	lineNumber := 0
	for scanner.Scan() {
		lineNumber++
		line := strings.TrimSpace(scanner.Text())
		if line == "" || strings.HasPrefix(line, "#") {
			continue
		}
		line = strings.TrimPrefix(line, "export ")
		key, value, found := strings.Cut(line, "=")
		if !found {
			return fmt.Errorf("invalid line %d in env file %s", lineNumber, path)
		}
		key = strings.TrimSpace(key)
		if key == "" {
			return fmt.Errorf("missing key on line %d in env file %s", lineNumber, path)
		}
		if value, exists := os.LookupEnv(key); exists && value != "" {
			continue
		}
		if err := os.Setenv(key, Unquote(value)); err != nil {
			return fmt.Errorf("setting %s from env file %s: %w", key, path, err)
		}
	}
	if err := scanner.Err(); err != nil {
		return fmt.Errorf("reading env file %s: %w", path, err)
	}
	return nil
}

// Unquote removes optional surrounding single or double quotes and inline
// comments outside quotes.
func Unquote(value string) string {
	value = strings.TrimSpace(value)
	if value == "" {
		return ""
	}

	quote := value[0]
	if (quote == '"' || quote == '\'') && len(value) >= 2 && value[len(value)-1] == quote {
		return value[1 : len(value)-1]
	}
	if index := strings.Index(value, " #"); index >= 0 {
		value = strings.TrimSpace(value[:index])
	}
	return value
}
