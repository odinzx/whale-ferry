#!/bin/zsh
set -eu
cd "${0:a:h:h}"
if [[ -z "${PREFIX:-}" ]]; then
  if command -v brew >/dev/null; then PREFIX="$(brew --prefix)"
  else PREFIX="/usr/local"; fi
fi
typeset -a flags
flags=(-std=c++20 -O3 -ffast-math)
if [[ "$1" == music/* ]]; then
  "${CXX:-clang++}" "${flags[@]}" "$1.cpp" -o "$1"
elif command -v pkg-config >/dev/null && pkg-config --exists libpng; then
  "${CXX:-clang++}" "${flags[@]}" "$1.cpp" -o "$1" $(pkg-config --cflags --libs libpng) -lz
else
  "${CXX:-clang++}" "${flags[@]}" -I"$PREFIX/include" -L"$PREFIX/lib" "$1.cpp" -o "$1" -lpng -lz
fi
