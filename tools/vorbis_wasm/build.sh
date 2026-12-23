#!/bin/sh
# Builds web/vorbis.wasm from third_party/stb/stb_vorbis.c with plain clang and wasm-ld (no emscripten, no libc).
# The web builder's DS converter uses it to unpack the sounds, so it does not depend on the browser playing Ogg.
set -e
cd "$(dirname "$0")/../.."
F="--target=wasm32 -O2 -ffreestanding -fno-builtin -nostdlib -fno-math-errno -w"
clang $F -I tools/vorbis_wasm/stub -c tools/vorbis_wasm/shim.c -o /tmp/vorbis.o
wasm-ld --no-entry --export=reset --export=alloc --export=decode --export=pcm --export=channels --export=rate --export=memory --allow-undefined -o web/vorbis.wasm /tmp/vorbis.o
