#!/bin/bash
# Fails when a built iOS app is missing one of the library's classes. They are all
# looked up by name at runtime, so an app builds without them and renders nothing.
set -euo pipefail

app=$1
ios="$(cd "$(dirname "$0")/../../ios" && pwd)"
test -d "$app"

expected=$(
  sed -nE 's/^@implementation ([A-Za-z]+).*/\1/p' "$ios"/*.mm
  sed -nE 's/^(@MainActor )?@objc\(([A-Za-z]+)\).*/\2/p' "$ios"/*.swift
)
test -n "$expected"

# A Debug app keeps its code in a .debug.dylib, and frameworks can hold more.
linked=$(find "$app" -type f \( -perm -u+x -o -name '*.dylib' \) -exec nm -gU {} \; 2>/dev/null || true)

missing=0
for class in $expected; do
  if ! grep -qE "_OBJC_CLASS_\\\$_$class$" <<<"$linked"; then
    echo "::error::$class is not linked into $app"
    missing=1
  fi
done
exit $missing
