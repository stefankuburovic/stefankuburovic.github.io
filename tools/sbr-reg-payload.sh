#!/bin/bash
# Asks for the prototype password without showing it, then runs the payload tool.
# ./tools/sbr-reg-payload.sh decrypt|encrypt|new <dir>
read -rs -p "Šifra prototipa: " SBR_PASS; echo
if [ "$1" = new ]; then
  read -rs -p "Ponovi šifru: " SBR_PASS2; echo
  [ "$SBR_PASS" = "$SBR_PASS2" ] || { echo "Šifre se ne poklapaju."; exit 1; }
  [ ${#SBR_PASS} -ge 8 ] || { echo "Šifra mora imati bar 8 znakova."; exit 1; }
fi
SBR_PASS="$SBR_PASS" exec node "$(dirname "$0")/sbr-reg-payload.mjs" "$@"
