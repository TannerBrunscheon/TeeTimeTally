FROM flyway/flyway:13-alpine

COPY TeeTimeTally.Database/migrations /flyway/sql/
