"""Serve the local static site with byte-range requests for demo videos."""

import argparse
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from os import fstat
from pathlib import Path
import re


SITE_ROOT = Path(__file__).resolve().parents[1]


def video_range(header, size):
    """Return an inclusive byte interval or None for an unsatisfiable range."""
    match = re.fullmatch(r"bytes=(\d*)-(\d*)", header.strip(), re.IGNORECASE)
    if not match or not any(match.groups()):
        return (0, size - 1, False)
    first, last = match.groups()
    try:
        if first:
            start = int(first)
            end = min(int(last), size - 1) if last else size - 1
        else:
            start, end = max(0, size - int(last)), size - 1
    except ValueError:
        return None
    if start >= size or end < start:
        return None
    return (start, end, True)


class PreviewHandler(SimpleHTTPRequestHandler):
    def send_head(self):
        self.video_remaining = None
        file = Path(self.translate_path(self.path))
        if file.suffix.lower() != ".mp4" or not file.is_file():
            return super().send_head()

        try:
            source = file.open("rb")
        except OSError:
            return super().send_head()

        metadata = fstat(source.fileno())
        size = metadata.st_size
        interval = video_range(self.headers.get("Range", ""), size)
        if interval is None:
            source.close()
            self.send_response(HTTPStatus.REQUESTED_RANGE_NOT_SATISFIABLE)
            self.send_header("Content-Range", f"bytes */{size}")
            self.send_header("Content-Length", "0")
            self.end_headers()
            return None

        start, end, partial = interval
        source.seek(start)
        self.video_remaining = end - start + 1
        self.send_response(HTTPStatus.PARTIAL_CONTENT if partial else HTTPStatus.OK)
        self.send_header("Accept-Ranges", "bytes")
        if partial:
            self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.send_header("Content-Type", "video/mp4")
        self.send_header("Content-Length", str(self.video_remaining))
        self.send_header("Last-Modified", self.date_time_string(metadata.st_mtime))
        self.end_headers()
        return source

    def copyfile(self, source, outputfile):
        if self.video_remaining is None:
            return super().copyfile(source, outputfile)

        remaining = self.video_remaining
        try:
            while remaining:
                block = source.read(min(128 * 1024, remaining))
                if not block:
                    break
                outputfile.write(block)
                remaining -= len(block)
        except (BrokenPipeError, ConnectionResetError):
            # Seeking can interrupt an in-progress read and start a new range.
            return


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("port", type=int, nargs="?", default=4173)
    args = parser.parse_args()

    def handler(*params):
        return PreviewHandler(*params, directory=str(SITE_ROOT))

    with ThreadingHTTPServer(("127.0.0.1", args.port), handler) as server:
        print(f"Preview at http://127.0.0.1:{server.server_port}/", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
