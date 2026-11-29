FROM flyway/flyway:11-alpine

COPY TeeTimeTally.Database/migrations /flyway/sql/
