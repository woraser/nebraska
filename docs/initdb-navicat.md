# Initialize the database with a Navicat URI

Nebraska supports Navicat connection URIs in `NEBRASKA_DB_URL`. The URI is
converted to a PostgreSQL URL before opening the database.

Example:

```env
NEBRASKA_DB_URL="navicat://conn.pgsql?Conn.Host=10.111.197.31&Conn.InitialDatabase=postgres&Conn.Name=mac_mini_pg_your_password&Conn.Port=5432&Conn.UseHTTP=false&Conn.UseSSH=false&Conn.UseSSL=false&Conn.UseSocketFile=false&Conn.Username=postgres"
NEBRASKA_DB_PASSWORD=your-password
```

`Conn.Name` is the Navicat connection display name; it is not used as the
database password. Set the password in `Conn.Password=...` or
`NEBRASKA_DB_PASSWORD`.

The database is chosen in this order:

1. `Conn.InitialDatabase`
2. `Conn.Database`
3. `NEBRASKA_DB_NAME`
4. `nebraska`

To initialize the database without forgetting `backend/.env`, run:

```bash
make -C backend initdb
```

Equivalent direct command:

```bash
make -C backend tools
backend/tools/init-db.sh
```

> **Warning:** Nebraska `initdb` drops existing tables before applying
> migrations. Do not point it at a database that contains data you need.

If the database does not exist, create it first, for example:

```sql
CREATE DATABASE nebraska;
```
