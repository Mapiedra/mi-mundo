#!/usr/bin/env bash
# Capturas con Edge sin ventana, para comparar el aspecto antes y después de un cambio.
# Uso: BASE=https://mapiedra.github.io/mi-garage OUT=pruebas/ref DPR=1 \
#        bash scripts/pruebas/capturas.sh <etiqueta> <ancho,alto> <ruta1> [ruta2...]
# La app acepta ?captura para saltarse la pantalla «¡Vamos!». Ruta vacía ("") = inicio.
EDGE="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
OUTDIR="${OUT:-pruebas/capturas}"
PROF="$(cygpath -m "${TMP:-/tmp}")/mm-capturas"
label=$1; size=$2; shift 2
mkdir -p "$OUTDIR"
OUTW="$(cygpath -m "$(realpath "$OUTDIR")")"
for r in "$@"; do
  name="$label-$(printf %s "${r:-inicio}" | tr / _)"
  out="$OUTW/$name.png"
  rm -f "$out"
  "$EDGE" --headless=new --disable-gpu --hide-scrollbars --no-first-run --user-data-dir="$PROF-$name-$RANDOM" \
    --window-size=$size --force-device-scale-factor=${DPR:-1} --virtual-time-budget=4000 --screenshot="$out" "${BASE}/?captura#/$r" >/dev/null 2>&1
  for i in $(seq 1 30); do [ -s "$out" ] && break; sleep 1; done
  [ -s "$out" ] && echo "ok $name" || echo "FALLO $name"
done
