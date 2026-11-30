#!/bin/sh
# Збирає тестову копію test/index.html з робочої сторінки index.html.
# Код застосунку — той самий; відмінності лише такі:
#   - без telegram-web-app.js (Telegram підміняє demo.js);
#   - перед кодом застосунку підключено demo.js (демодані, імітація сервера, панель сценаріїв 🧪);
#   - замість start() викликається demoStart().
# Запуск: sh test/make.sh (з кореня репозиторію).
set -e
cd "$(dirname "$0")/.."
# Захист: якщо в тестовій копії є правки, яких ще немає в index.html, не затирати їх (FORCE=1 — затерти).
if [ -f test/index.html ] && [ -z "$FORCE" ]; then
  sed -e 's#<title>ТЕСТ · Благодать — графік</title>#<title>Благодать — графік</title>\n<script src="https://telegram.org/js/telegram-web-app.js"></script>#' \
      -e '\#^<script src="demo.js"></script>$#d' -e 's#^demoStart();$#start();#' test/index.html | cmp -s - index.html || {
    echo "У test/index.html є правки, яких немає в index.html. Спершу test/promote.sh (після «ок») або FORCE=1."; exit 1; }
fi
sed \
  -e 's#<title>Благодать — графік</title>#<title>ТЕСТ · Благодать — графік</title>#' \
  -e '\#<script src="https://telegram.org/js/telegram-web-app.js"></script>#d' \
  -e 's#^<script>$#<script src="demo.js"></script>\n<script>#' \
  -e 's#^start();$#demoStart();#' \
  index.html > test/index.html
grep -q 'demoStart();' test/index.html
grep -q '<script src="demo.js">' test/index.html
echo "test/index.html зібрано"
