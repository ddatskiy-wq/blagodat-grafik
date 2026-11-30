#!/bin/sh
# Збирає тестову копію test/index.html з робочої сторінки index.html.
# Код застосунку — той самий; відмінності лише такі:
#   - без telegram-web-app.js (Telegram підміняє demo.js);
#   - перед кодом застосунку підключено demo.js (демодані, імітація сервера, панель сценаріїв 🧪);
#   - замість start() викликається demoStart().
# Запуск: sh test/make.sh (з кореня репозиторію).
set -e
cd "$(dirname "$0")/.."
sed \
  -e 's#<title>Благодать — графік</title>#<title>ТЕСТ · Благодать — графік</title>#' \
  -e '\#<script src="https://telegram.org/js/telegram-web-app.js"></script>#d' \
  -e 's#^<script>$#<script src="demo.js"></script>\n<script>#' \
  -e 's#^start();$#demoStart();#' \
  index.html > test/index.html
grep -q 'demoStart();' test/index.html
grep -q '<script src="demo.js">' test/index.html
echo "test/index.html зібрано"
