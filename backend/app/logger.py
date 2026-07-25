"""
logger.py
---------
Application-wide logging configuration. Logs to both console (for Docker/dev)
and a rotating file handler (for production diagnostics).
"""

import logging
import os
from logging.handlers import RotatingFileHandler

from app.config import settings


def setup_logging() -> logging.Logger:
    os.makedirs(os.path.dirname(settings.LOG_FILE), exist_ok=True)

    logger = logging.getLogger("crop_api")
    logger.setLevel(settings.LOG_LEVEL)

    if logger.handlers:
        return logger  # avoid duplicate handlers on reload

    formatter = logging.Formatter(
        "%(asctime)s | %(levelname)-8s | %(name)s | %(message)s"
    )

    console_handler = logging.StreamHandler()
    console_handler.setFormatter(formatter)
    logger.addHandler(console_handler)

    file_handler = RotatingFileHandler(
        settings.LOG_FILE, maxBytes=5 * 1024 * 1024, backupCount=3
    )
    file_handler.setFormatter(formatter)
    logger.addHandler(file_handler)

    return logger


logger = setup_logging()
