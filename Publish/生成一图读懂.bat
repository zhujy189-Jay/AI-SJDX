@echo off
chcp 65001 >nul

:: 一图读懂生成器批处理脚本
:: 使用方法：双击运行，按照提示输入相关信息

echo ==============================================
echo          一图读懂生成器
 echo ==============================================
echo.echo 本工具使用Minimax API生成"一图读懂"信息图表
echo 请按照提示输入相关信息，完成后将自动生成HTML文件
echo.echo ==============================================

:: 设置Python脚本路径
set PYTHON_SCRIPT=.trae\skills\infographic-generator\generate_infographic.py

:: 检查Python是否安装
echo 检查Python环境...
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo 错误：未找到Python环境，请先安装Python 3.6+
    echo 下载地址：https://www.python.org/downloads/
    pause
    exit /b 1
)

:: 检查requests库是否安装
echo 检查依赖库...
python -c "import requests" >nul 2>&1
if %errorlevel% neq 0 (
    echo 正在安装requests库...
    pip install requests
    if %errorlevel% neq 0 (
        echo 错误：安装requests库失败
        pause
        exit /b 1
    )
)

:: 检查API密钥配置
echo 检查API配置...
for /f "tokens=*" %%i in ('python -c "import re; f=open(r'%PYTHON_SCRIPT%', 'r', encoding='utf-8'); c=f.read(); f.close(); print('YOUR_MINIMAX_API_KEY' in c)"') do set NEED_API_KEY=%%i

if %NEED_API_KEY% equ True (
    echo 警告：未配置Minimax API密钥
    echo 请编辑 %PYTHON_SCRIPT% 文件，将 YOUR_MINIMAX_API_KEY 替换为实际的API密钥
    echo 获取API密钥：https://platform.minimaxi.com/
    echo.echo 按任意键继续（使用示例模式）...
    pause >nul
    echo 正在使用示例模式运行...
    python "%PYTHON_SCRIPT%"
    pause
    exit /b 0
)

:: 获取用户输入
echo.echo 请输入以下信息：
echo ==============================================

set /p THEME=主题：
if "%THEME%"=="" set THEME=示例主题

echo.echo 请输入核心信息（例如：年度工作目标、重点任务和实施步骤）
set /p CORE_INFO=核心信息：
if "%CORE_INFO%"=="" set CORE_INFO=示例核心信息

echo.echo 请输入目标受众（例如：公司员工、一线生产人员）
set /p AUDIENCE=目标受众：
if "%AUDIENCE%"=="" set AUDIENCE=示例受众

echo.echo 请输入需要突出的重点信息（例如：关键指标和操作流程）
set /p HIGHLIGHTS=重点信息：
if "%HIGHLIGHTS%"=="" set HIGHLIGHTS=示例重点信息

echo.echo 请输入风格偏好（例如：简洁明了、蓝色调、科技感）
set /p STYLE=风格偏好：
if "%STYLE%"=="" set STYLE=简洁明了、蓝色调

echo ==============================================
echo 正在生成一图读懂...
echo ==============================================

:: 构建Python命令并执行
python -c "
import sys
sys.path.append('.trae\\skills\\infographic-generator')
from generate_infographic import InfographicGenerator

generator = InfographicGenerator()
theme = '%THEME%'
core_info = '%CORE_INFO%'
audience = '%AUDIENCE%'
highlights = '%HIGHLIGHTS%'
style = '%STYLE%'

try:
    result_file = generator.generate_infographic(theme, core_info, audience, highlights, style)
    print('\n==============================================')
    print('生成成功！')
    print('文件保存为：', result_file)
    print('请在浏览器中打开该文件查看结果')
except Exception as e:
    print('\n==============================================')
    print('生成失败:', str(e))
    print('请检查API密钥是否正确，以及网络连接是否正常')
"

echo ==============================================
echo 操作完成！
echo 按任意键退出...
pause >nul
