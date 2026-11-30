#!/bin/sh
# Переносить тестову копію в робочу сторінку: test/index.html → index.html
# (повертає Telegram-скрипт, прибирає demo.js, demoStart() → start()).
# Запускати лише після «ок» Давида; далі — PR як завжди.
set -e
cd "$(dirname "$0")/.."
sed \
  -e 's#<title>ТЕСТ · Благодать — графік</title>#<title>Благодать — графік</title>\n<script src="https://telegram.org/js/telegram-web-app.js"></script>#' \
  -e '\#^<script src="demo.js"></script>$#d' \
  -e 's#^demoStart();$#start();#' \
  test/index.html > index.html
! grep -q 'demo.js\|demoStart' index.html
echo "index.html оновлено з тестової копії"
