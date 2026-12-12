#!/bin/bash
set -eu
root="$PWD"
tmp=$(mktemp -d)
npm pack --ignore-scripts --pack-destination "$tmp"
cd "$tmp"
npm init -y >/dev/null
npm install --ignore-scripts --no-audit --no-fund ./baseem-*.tgz
test ! -d node_modules/three
test "$(node_modules/.bin/baseem smile Hello)" = 'Hello :)'
node -e "require('assert').equal(require('baseem')('Hello'),'Hello :)')"
node --input-type=module -e "import smile from 'baseem';import assert from 'node:assert';assert.equal(smile('Hi'),'Hi :)')"
cat > check.cts <<'TS'
import smile = require('baseem')
const text:string = smile(123)
smile.scene(document.body, 'bubbles')
TS
cat > check.mts <<'TS'
import smile, {express, type Mood} from 'baseem'
import {companion} from 'baseem/three'
const mood:Mood='happy'
const text:string=smile('hi')
express(document.body,mood)
// @ts-expect-error invalid preset
express(document.body,'typo')
TS
"$root/node_modules/.bin/tsc" --strict --module nodenext --target es2022 --noEmit check.cts check.mts
