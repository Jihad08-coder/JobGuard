"""Start the Django development server with python app.py [--port 8000]."""
import argparse
import os

from django.core.management import execute_from_command_line


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8000)
    args = parser.parse_args()
    os.environ.setdefault("DJANGO_SETTINGS_MODULE", "jobguard.settings")
    execute_from_command_line(["app.py", "runserver", f"127.0.0.1:{args.port}"])
