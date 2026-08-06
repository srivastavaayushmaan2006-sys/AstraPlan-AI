import logging
import sys

logger = logging.getLogger("AstraPlan")
logger.setLevel(logging.INFO)

# Prevent duplicate logs if the file is imported multiple times
if not logger.handlers:
    handler = logging.StreamHandler(sys.stdout)

    formatter = logging.Formatter(
        "%(asctime)s | %(levelname)s | %(message)s"
    )

    handler.setFormatter(formatter)

    logger.addHandler(handler)

logger.propagate = False