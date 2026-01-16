import os


class Config:
    DEBUG = True
    SECRET_KEY = os.environ.get("SECRET_KEY", "dev-secret-key")
    SQLALCHEMY_DATABASE_URI = os.environ.get(
        "DATABASE_URL",
       "postgresql://kavya@localhost:5432/expense_tracker_db",
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False


config = Config()

