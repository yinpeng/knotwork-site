#!/bin/sh
# SPDX-License-Identifier: MIT
# MIT License
#
# Copyright (c) 2026 Authine
#
# Permission is hereby granted, free of charge, to any person obtaining a copy
# of this software and associated documentation files (the "Software"), to deal
# in the Software without restriction, including without limitation the rights
# to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
# copies of the Software, and to permit persons to whom the Software is
# furnished to do so, subject to the following conditions:
#
# The above copyright notice and this permission notice shall be included in all
# copies or substantial portions of the Software.
#
# THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
# IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
# FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
# AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
# LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
# OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
# SOFTWARE.

install_knotwork() (
    set -eu
    die() { printf '%s\n' "$*" >&2; exit 1; }
    [ "$(id -u)" != 0 ] || die '请用普通用户安装，无需 sudo。'
    case "$(uname -s)-$(uname -m)" in
        Darwin-arm64) platform=macos-arm64; digest=5d2b03ac634a2df80f61c9122a2a4b5c222f87359c562a823d1801603d2670c0 ;;
        Linux-x86_64) platform=linux-x86_64; digest=abe52b792a9244847c08027210c0781d887b3630f8f9364a0c75e4db9c0afb90 ;;
        *) die '本预览版支持 macOS Apple Silicon 和 Linux x86_64 (glibc)。' ;;
    esac
    [ "$#" -le 1 ] || die '用法：sh install.sh [本地预览包.tar.gz]'
    base=knotwork-0.1.0-dev-f121aecf55e3-$platform
    bin=${KNOTWORK_INSTALL_DIR:-"$HOME/.local/bin"}
    case "$bin" in /*) ;; *) die '安装目录需为绝对路径。';; esac
    name=knotwork
    if command -v knotwork >/dev/null 2>&1 || [ -e "$bin/knotwork" ] || [ -L "$bin/knotwork" ]; then
        name=knotwork-preview
    fi
    target=$bin/$name
    dest=$bin/.$base
    for file in "$dest" "$target"; do
        if [ -e "$file" ] || [ -L "$file" ]; then die "已存在，未覆盖 $file"; fi
    done
    mkdir -p "$bin"
    temp=$(mktemp -d "$bin/.knotwork-download.XXXXXXXX")
    trap 'rm -f "$temp/pkg"; rmdir "$temp" 2>/dev/null || true' EXIT
    trap 'exit 1' HUP INT TERM
    if [ "$#" -eq 1 ]; then
        cat <"$1" > "$temp/pkg"
    else
        curl --proto '=https' --proto-redir '=https' -fsSL --retry 2 "https://github.com/yinpeng/knotwork-site/releases/download/v0.1.0-dev.f121aecf55e3/$base.tar.gz" -o "$temp/pkg"
    fi
    if command -v sha256sum >/dev/null 2>&1; then
        sum=$(sha256sum < "$temp/pkg")
    else
        sum=$(shasum -a 256 < "$temp/pkg")
    fi
    [ "${sum%% *}" = "$digest" ] || die '校验失败，未安装。'
    tar -xzf "$temp/pkg" -C "$temp"
    for file in LICENSE.txt THIRD-PARTY-NOTICES.txt licenses/rust-1.101.0/COPYRIGHT-library.html; do
        [ -s "$temp/$base/$file" ] || die '许可文件不完整。'
    done
    "$temp/$base/bin/knotwork" --version || die "运行检查失败，请检查平台与系统兼容性。暂存目录 $temp"
    mv "$temp/$base" "$dest"
    ln -s "$dest/bin/knotwork" "$target"
    printf '已安装 %s\n许可和示例位于 %s\n' "$target" "$dest"
    case ":$PATH:" in *":$bin:"*) ;; *) printf '可在终端运行 export PATH="%s:$PATH"\n' "$bin";; esac
)
install_knotwork "$@"
