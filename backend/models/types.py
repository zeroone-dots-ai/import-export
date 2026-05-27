"""
Portable SQLAlchemy column types that work on both PostgreSQL and SQLite.

PostgreSQL gets native ARRAY and JSONB types (indexable, queryable).
SQLite falls back to JSON storage (standard JSON column).
"""

from sqlalchemy import JSON, Text
from sqlalchemy.types import TypeDecorator


class PortableArray(TypeDecorator):
    """
    ARRAY(String) on PostgreSQL, JSON on SQLite.

    Stores arrays as native PostgreSQL arrays or JSON lists.
    Always returns Python lists.
    """

    impl = Text
    cache_ok = True

    def load_dialect_impl(self, dialect):
        if dialect.name == "postgresql":
            from sqlalchemy.dialects.postgresql import ARRAY
            from sqlalchemy import String
            return dialect.type_descriptor(ARRAY(String))
        return dialect.type_descriptor(JSON)

    def process_bind_param(self, value, dialect):
        if value is None:
            return value
        if dialect.name == "postgresql":
            return value  # PostgreSQL handles list natively
        return value  # JSON handles list natively

    def process_result_value(self, value, dialect):
        if value is None:
            return []
        return list(value)


class PortableJSONB(TypeDecorator):
    """
    JSONB on PostgreSQL, JSON on SQLite.

    JSONB is indexable and queryable on PostgreSQL.
    Falls back to standard JSON on SQLite.
    """

    impl = Text
    cache_ok = True

    def load_dialect_impl(self, dialect):
        if dialect.name == "postgresql":
            from sqlalchemy.dialects.postgresql import JSONB
            return dialect.type_descriptor(JSONB)
        return dialect.type_descriptor(JSON)

    def process_bind_param(self, value, dialect):
        return value

    def process_result_value(self, value, dialect):
        return value
