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
        Darwin-arm64) platform=macos-arm64; digest=309eb6a4e770fd5f44c5603281e6a73bb55bea75f02334e713ca8e6b9dba3275 ;;
        Linux-x86_64) platform=linux-x86_64; digest=d0b8bf2e5f6a7f6aa0232d75133410be8c6c9be6ed2bff078a7dfc026ccb0df8 ;;
        *) die '本预览版支持 macOS Apple Silicon 和 Linux x86_64 (glibc)。' ;;
    esac
    [ "$#" -le 1 ] || die '用法：sh install.sh [本地预览包.tar.gz]'
    version=0.1.0-alpha.2
    release_tag=v0.1.0-alpha.2
    revision=21fe950bc5ae
    base=knotwork-$version-$revision-$platform
    bin=${KNOTWORK_INSTALL_DIR:-"$HOME/.local/bin"}
    case "$bin" in /*) ;; *) die '安装目录需为绝对路径。';; esac
    mkdir -p "$bin"
    dest=$bin/.$base

    # Recognize the exact local layout used by the first public installer.
    managed_target() {
        [ -L "$1" ] || return 1
        link=$(readlink "$1") || return 1
        dir=${link%/bin/knotwork}
        [ "$link" = "$dir/bin/knotwork" ] && [ "${dir%/*}" = "$bin" ] || return 1
        printf '%s\n' "${dir##*/}" | LC_ALL=C grep -Eq "^\.knotwork-[0-9]+\.[0-9]+\.[0-9]+(-[A-Za-z0-9.]+)?-[a-f0-9]{12}-$platform$" || return 1
        [ ! -L "$dir" ] && [ ! -L "$dir/bin" ] && [ ! -L "$link" ] &&
            [ -f "$link" ] && [ -x "$link" ] &&
            [ -s "$dir/LICENSE.txt" ] && [ -s "$dir/THIRD-PARTY-NOTICES.txt" ] ||
            die "安装目录不完整，保留原状 $dir"
        previous=$link
        target=$1
    }

    previous=
    target=
    if ! managed_target "$bin/knotwork" && ! managed_target "$bin/knotwork-preview"; then
        target=$bin/knotwork
        if command -v knotwork >/dev/null 2>&1 || [ -e "$target" ] || [ -L "$target" ]; then
            target=$bin/knotwork-preview
        fi
        if [ -e "$target" ] || [ -L "$target" ]; then die "已有非本站安装，未覆盖 $target"; fi
    fi
    if [ "$previous" = "$dest/bin/knotwork" ]; then
        printf '已是官网当前版本 %s · %s，保留 %s\n' "$version" "$revision" "$target"
        exit 0
    fi
    if [ -e "$dest" ] || [ -L "$dest" ]; then die "版本目录已存在，请先核对 $dest"; fi
    temp=$(mktemp -d "$bin/.knotwork-download.XXXXXXXX")
    lock=$bin/.knotwork-install.lock
    locked=no
    cleanup() {
        if [ "$locked" = yes ]; then rmdir "$lock" || true; fi
        rm -f "$temp/pkg" "$temp/next"
        rmdir "$temp" 2>/dev/null || printf '请核对暂存目录 %s\n' "$temp" >&2
    }
    trap cleanup EXIT
    trap 'exit 1' HUP INT TERM
    if [ "$#" -eq 1 ]; then
        cat <"$1" > "$temp/pkg"
    else
        curl --proto '=https' --proto-redir '=https' -fsSL --connect-timeout 20 --retry 2 "https://github.com/yinpeng/knotwork-site/releases/download/$release_tag/$base.tar.gz" -o "$temp/pkg"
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
    info=$("$temp/$base/bin/knotwork" --version) || die '新版运行检查失败，未切换命令。'
    case "$info" in
        "knotwork $version (commit $revision,"*) ;;
        *) die "版本与发布信息不匹配，未切换命令 $info" ;;
    esac

    # Serialize only publication. Downloads never block the current command.
    mkdir "$lock" 2>/dev/null || die "无法取得安装锁，确认没有安装进程后检查 $lock"
    locked=yes
    if [ -e "$dest" ] || [ -L "$dest" ]; then die "版本目录已变化，未覆盖 $dest"; fi
    if [ -n "$previous" ]; then
        [ -L "$target" ] && [ "$(readlink "$target")" = "$previous" ] && [ -f "$target" ] ||
            die '原命令已变化，未切换。'
    elif [ -e "$target" ] || [ -L "$target" ]; then
        die "安装目标已变化，未覆盖 $target"
    fi
    mv "$temp/$base" "$dest"
    if [ -n "$previous" ]; then
        ln -s "$dest/bin/knotwork" "$temp/next"
        mv -f "$temp/next" "$target" || die "切换失败，新版本保留在 $dest"
        printf '已升级 %s，旧版保留在 %s\n' "$target" "$previous"
    else
        ln -s "$dest/bin/knotwork" "$target"
        printf '已安装 %s\n' "$target"
    fi
    printf '%s\n许可和示例位于 %s\n' "$info" "$dest"
    case ":$PATH:" in *":$bin:"*) ;; *) printf '可在终端运行 export PATH="%s:$PATH"\n' "$bin";; esac
)
install_knotwork "$@"
