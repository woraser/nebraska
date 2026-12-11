package main

import (
	"log"

	"github.com/flatcar/nebraska/backend/pkg/api"
	"github.com/flatcar/nebraska/backend/pkg/envfile"
)

func main() {
	if err := envfile.LoadAuto(); err != nil {
		log.Fatal(err)
	}

	if _, err := api.NewWithMigrations(api.OptionInitDB); err != nil {
		log.Fatal(err)
	}
}
