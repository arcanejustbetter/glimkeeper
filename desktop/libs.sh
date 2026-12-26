#!/bin/sh
# Gets the three libraries the Windows program is built with, at the exact versions it was tested with: sh desktop/libs.sh <folder>
set -e; mkdir -p "$1"; cd "$1"
get() { [ -d "$1" ] || git clone -q "$2" "$1"; git -C "$1" checkout -q "$3"; }
get go-webview2 https://github.com/jchv/go-webview2 56598839c808a2340edee99204db479f410e9bf4
get go-winloader https://github.com/jchv/go-winloader c1995be93bd1362cba4d3d0ba6bfe0efdd0bcaf8
get sys https://github.com/golang/sys cbc2f6131de562a16438d9f5b56a35495326bf55
