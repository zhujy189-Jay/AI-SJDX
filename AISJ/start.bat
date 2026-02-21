@echo off
echo ========================================
echo    商机管理系统 启动脚本
echo ========================================
echo.

cd /d "%~dp0"

if not exist .env (
    echo [警告] 未找到 .env 文件
    echo 请复制 .env.example 为 .env 并配置 ZHIPU_API_KEY
    echo.
    copy .env.example .env
    echo 已创建 .env 文件，请编辑后重新启动
    notepad .env
    exit /b 1
)

echo [1/2] 检查依赖...
pip install -r requirements.txt -q

echo [2/2] 启动服务...
echo.
echo 服务地址: http://localhost:5000
echo 按 Ctrl+C 停止服务
echo.

python app.py
