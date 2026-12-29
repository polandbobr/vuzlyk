#!/usr/bin/env bash
# Вузлик: установка рядом с уже работающим сайтом (Caddy).
# Запуск: bash install.sh домен
# Повторный запуск безопасен. Чужие настройки не меняются, кроме одной строки import в Caddyfile.
set -euo pipefail
D="${1:-}"; DIR=/srv/vuzlyk; REPO="${REPO:-https://github.com/polandbobr/vuzlyk.git}"
CF=/etc/caddy/Caddyfile; SITE=/etc/caddy/sites/vuzlyk.caddy
say(){ printf '\n\033[1;36m▸ %s\033[0m\n' "$*"; }; die(){ printf '\n\033[1;31m✖ %s\033[0m\n' "$*" >&2; exit 1; }
[ "$(id -u)" = 0 ] || die "Запусти от root."
[[ "$D" =~ ^([a-z0-9-]+\.)+[a-z]{2,}$ ]] || die "Укажи домен: bash install.sh cybervuzlyk.com"

say "Проверяю, что уже работает на сервере"
if pgrep -f 'crypto-intel/scripts/install.sh' >/dev/null; then die "Сейчас идёт установка первого сайта. Дождись её «Готово» и запусти снова."; fi
if ! command -v caddy >/dev/null || [ ! -f "$CF" ] || ! systemctl is-active -q caddy; then
  ss -ltnp 2>/dev/null | grep -E ':(80|443)\b' || echo "порты 80 и 443 свободны"
  die "Работающий Caddy не найден, ничего не менял. Сначала закончи установку первого сайта. Если он уже открывается, пришли строки выше."
fi
IP=$(curl -4fsS --max-time 10 https://api.ipify.org || true)
at(){ getent ahostsv4 "$1" 2>/dev/null | awk '{print $1}' | sort -u | head -1 || true; }
A=$(at "$D"); echo "сервер: ${IP:-?}   $D → ${A:-нет записи}"
[ -n "$A" ] || die "У $D ещё нет A-записи. Добавь её в Cloudflare, подожди пару минут и запусти снова."
[ -z "$IP" ] || [ "$A" = "$IP" ] || die "$D ведёт на $A, а не на $IP. Проверь адрес и что облачко серое (DNS only)."
WWW=""; [ -n "$IP" ] && [ "$(at "www.$D")" = "$IP" ] && WWW=1

# Соседние сайты: запоминаем, отвечают ли они
hosts(){ caddy adapt --config "$CF" --adapter caddyfile 2>/dev/null | python3 -c '
import json,sys
o=set()
def w(x):
    if isinstance(x,dict):
        for k,v in x.items():
            if k=="host" and isinstance(v,list): o.update(h for h in v if isinstance(h,str) and "*" not in h)
            else: w(v)
    elif isinstance(x,list):
        for v in x: w(v)
try: w(json.load(sys.stdin))
except Exception: pass
print("\n".join(sorted(o)))' || true; }
code(){ curl -ks -o /dev/null --max-time 10 --resolve "$1:443:127.0.0.1" -w '%{http_code}' "https://$1/" || true; }
declare -A WAS; for h in $(hosts); do case "$h" in "$D"|"www.$D") ;; *) WAS[$h]=$(code "$h"); echo "соседний сайт $h: ${WAS[$h]}";; esac; done

say "Загружаю сайт в $DIR"
command -v git >/dev/null || { apt-get -o DPkg::Lock::Timeout=300 update -qq; apt-get -o DPkg::Lock::Timeout=300 install -y -qq git; }
id vuzlyk >/dev/null 2>&1 || useradd --system --home-dir "$DIR" --shell /usr/sbin/nologin vuzlyk
G=$(command -v git)
if [ ! -d "$DIR/.git" ]; then
  [ -z "$(ls -A "$DIR" 2>/dev/null)" ] || die "Папка $DIR занята чем-то другим, не трогаю её."
  install -d -o vuzlyk -g vuzlyk -m 755 "$DIR"; runuser -u vuzlyk -- "$G" clone -q --depth 1 -b main "$REPO" "$DIR"
else
  runuser -u vuzlyk -- "$G" -C "$DIR" fetch -q --depth 1 origin main; runuser -u vuzlyk -- "$G" -C "$DIR" reset -q --hard origin/main
fi
[ -f "$DIR/index.html" ] || die "Файлы сайта не загрузились."

say "Подключаю домен"
B="$CF.bak-vuzlyk-$(date +%F-%H%M%S)"; cp -p "$CF" "$B"; OLD=$(mktemp); HAD=""; [ -f "$SITE" ] && { cp "$SITE" "$OLD"; HAD=1; }
undo(){ cp -p "$B" "$CF"; if [ -n "$HAD" ]; then cp "$OLD" "$SITE"; else rm -f "$SITE"; fi; }
reload(){ systemctl reload caddy 2>/dev/null || systemctl restart caddy; }
install -d -m 755 /etc/caddy/sites
{ [ -z "$WWW" ] || printf 'www.%s {\n\tredir https://%s{uri} permanent\n}\n\n' "$D" "$D"
cat <<C
$D {
	root * $DIR
	encode zstd gzip
	@hidden path /.git /.git/* /server /server/* /README.md /.nojekyll
	error @hidden 404
	header {
		Cache-Control "no-cache"
		X-Content-Type-Options nosniff
		X-Frame-Options DENY
		Referrer-Policy strict-origin-when-cross-origin
		-Server
	}
	file_server
	handle_errors {
		rewrite * /404.html
		file_server
	}
}
C
} > "$SITE"; chmod 644 "$SITE"
grep -qF 'import /etc/caddy/sites/*.caddy' "$CF" || printf '\nimport /etc/caddy/sites/*.caddy\n' >> "$CF"
if ! caddy validate --config "$CF" --adapter caddyfile >/tmp/vuzlyk-caddy.log 2>&1; then undo; tail -3 /tmp/vuzlyk-caddy.log; die "Caddy не принял настройки. Вернул как было, первый сайт не тронут."; fi
if ! reload; then undo; reload || true; die "Caddy не перезагрузился. Вернул прежние настройки."; fi
sleep 3
for h in "${!WAS[@]}"; do
  n=$(code "$h"); [ "$n" != 000 ] || { sleep 5; n=$(code "$h"); }; echo "соседний сайт $h: было ${WAS[$h]}, стало $n"
  if [ "${WAS[$h]}" != 000 ] && [ "$n" = 000 ]; then undo; reload || true; die "$h перестал отвечать, поэтому вернул прежние настройки."; fi
done

say "Включаю автообновление раз в 5 минут"
cat > /etc/systemd/system/vuzlyk-update.service <<C
[Unit]
Description=Vuzlyk site update
After=network-online.target
[Service]
Type=oneshot
User=vuzlyk
ExecStart=$G -C $DIR fetch -q --depth 1 origin main
ExecStart=$G -C $DIR reset -q --hard origin/main
NoNewPrivileges=yes
ProtectSystem=strict
ReadWritePaths=$DIR
ProtectHome=yes
PrivateTmp=yes
C
cat > /etc/systemd/system/vuzlyk-update.timer <<C
[Unit]
Description=Vuzlyk site update
[Timer]
OnBootSec=2min
OnUnitActiveSec=5min
[Install]
WantedBy=timers.target
C
systemctl daemon-reload; systemctl enable -q --now vuzlyk-update.timer

say "Жду сертификат (до 90 секунд)"
for _ in $(seq 18); do
  if curl -fsS -o /dev/null --max-time 8 --resolve "$D:443:127.0.0.1" "https://$D/" 2>/dev/null; then printf '\n\033[1;32m✅ Готово: https://%s\033[0m\n' "$D"; [ -n "$WWW" ] || echo "www.$D не подключён: нет записи в DNS."; exit 0; fi
  sleep 5
done
echo; journalctl -u caddy -n 40 --no-pager 2>/dev/null | grep -i "$D" | tail -5 || true
die "Сайт подключён, но сертификат ещё не выпущен. Подожди 5 минут и открой https://$D. Если не открылся, пришли строки выше."
