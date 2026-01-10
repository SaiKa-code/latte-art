@echo off
chcp 65001 > nul
echo ==========================================
echo       GitHub かんたん更新ツール
echo ==========================================

echo.
echo 1. 変更を検出しています...
git add .
echo.

set /p commit_msg="コミットメッセージを入力してください (エンターのみで「Update」になります): "
if "%commit_msg%"=="" set commit_msg=Update %date% %time%

echo.
echo 2. "%commit_msg%" として保存しています...
git commit -m "%commit_msg%"

echo.
echo 3. GitHubにアップロードしています...
git push

echo.
echo ==========================================
echo   更新が完了しました！
echo ==========================================
echo.
pause
