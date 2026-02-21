# 一图读懂生成器 PowerShell 脚本
# 使用方法：在PowerShell中运行，按照提示输入相关信息

Write-Host "==============================================" -ForegroundColor Cyan
Write-Host "          一图读懂生成器" -ForegroundColor Cyan
Write-Host "==============================================" -ForegroundColor Cyan
Write-Host "本工具使用Minimax API生成\"一图读懂\"信息图表" -ForegroundColor Green
Write-Host "请按照提示输入相关信息，完成后将自动生成HTML文件" -ForegroundColor Green
Write-Host "==============================================" -ForegroundColor Cyan

# 设置Python脚本路径
$PYTHON_SCRIPT = ".trae\skills\infographic-generator\generate_infographic.py"

# 检查Python是否安装
Write-Host "检查Python环境..." -ForegroundColor Yellow
try {
    $pythonVersion = python --version 2>&1
    Write-Host "Python版本: $pythonVersion" -ForegroundColor Green
} catch {
    Write-Host "错误：未找到Python环境，请先安装Python 3.6+" -ForegroundColor Red
    Write-Host "下载地址：https://www.python.org/downloads/" -ForegroundColor Yellow
    Read-Host "按Enter键退出..."
    exit 1
}

# 检查requests库是否安装
Write-Host "检查依赖库..." -ForegroundColor Yellow
try {
    python -c "import requests"
    Write-Host "requests库已安装" -ForegroundColor Green
} catch {
    Write-Host "正在安装requests库..." -ForegroundColor Yellow
    try {
        pip install requests
        Write-Host "requests库安装成功" -ForegroundColor Green
    } catch {
        Write-Host "错误：安装requests库失败" -ForegroundColor Red
        Read-Host "按Enter键退出..."
        exit 1
    }
}

# 检查API密钥配置
Write-Host "检查API配置..." -ForegroundColor Yellow
try {
    $content = Get-Content -Path $PYTHON_SCRIPT -Encoding UTF8 -Raw
    $NEED_API_KEY = $content -match "YOUR_MINIMAX_API_KEY"
    
    if ($NEED_API_KEY) {
        Write-Host "警告：未配置Minimax API密钥" -ForegroundColor Yellow
        Write-Host "请编辑 $PYTHON_SCRIPT 文件，将 YOUR_MINIMAX_API_KEY 替换为实际的API密钥" -ForegroundColor Yellow
        Write-Host "获取API密钥：https://platform.minimaxi.com/" -ForegroundColor Yellow
        Write-Host ""
        Read-Host "按Enter键继续（使用示例模式）..."
        Write-Host "正在使用示例模式运行..." -ForegroundColor Yellow
        python "$PYTHON_SCRIPT"
        Read-Host "按Enter键退出..."
        exit 0
    } else {
        Write-Host "API密钥配置正常" -ForegroundColor Green
    }
} catch {
    Write-Host "错误：读取配置文件失败" -ForegroundColor Red
    Read-Host "按Enter键退出..."
    exit 1
}

# 获取用户输入
Write-Host ""
Write-Host "请输入以下信息：" -ForegroundColor Yellow
Write-Host "==============================================" -ForegroundColor Cyan

$THEME = Read-Host "主题"
if ([string]::IsNullOrEmpty($THEME)) {
    $THEME = "示例主题"
}

Write-Host ""
Write-Host "请输入核心信息（例如：年度工作目标、重点任务和实施步骤）" -ForegroundColor Yellow
$CORE_INFO = Read-Host "核心信息"
if ([string]::IsNullOrEmpty($CORE_INFO)) {
    $CORE_INFO = "示例核心信息"
}

Write-Host ""
Write-Host "请输入目标受众（例如：公司员工、一线生产人员）" -ForegroundColor Yellow
$AUDIENCE = Read-Host "目标受众"
if ([string]::IsNullOrEmpty($AUDIENCE)) {
    $AUDIENCE = "示例受众"
}

Write-Host ""
Write-Host "请输入需要突出的重点信息（例如：关键指标和操作流程）" -ForegroundColor Yellow
$HIGHLIGHTS = Read-Host "重点信息"
if ([string]::IsNullOrEmpty($HIGHLIGHTS)) {
    $HIGHLIGHTS = "示例重点信息"
}

Write-Host ""
Write-Host "请输入风格偏好（例如：简洁明了、蓝色调、科技感）" -ForegroundColor Yellow
$STYLE = Read-Host "风格偏好"
if ([string]::IsNullOrEmpty($STYLE)) {
    $STYLE = "简洁明了、蓝色调"
}

Write-Host "==============================================" -ForegroundColor Cyan
Write-Host "正在生成一图读懂..." -ForegroundColor Yellow
Write-Host "==============================================" -ForegroundColor Cyan

# 构建Python命令并执行
try {
    $pythonCommand = 'import sys\nsys.path.append(".trae\\skills\\infographic-generator")\nfrom generate_infographic import InfographicGenerator\n\ngenerator = InfographicGenerator()\ntheme = "' + $THEME + '"\ncore_info = "' + $CORE_INFO + '"\naudience = "' + $AUDIENCE + '"\nhighlights = "' + $HIGHLIGHTS + '"\nstyle = "' + $STYLE + '"\n\ntry:\n    result_file = generator.generate_infographic(theme, core_info, audience, highlights, style)\n    print("\n==============================================")\n    print("生成成功！")\n    print("文件保存为：", result_file)\n    print("请在浏览器中打开该文件查看结果")\nexcept Exception as e:\n    print("\n==============================================")\n    print("生成失败:", str(e))\n    print("请检查API密钥是否正确，以及网络连接是否正常")'
    
    python -c $pythonCommand
    
    Write-Host "" -ForegroundColor White
    Write-Host "==============================================" -ForegroundColor Cyan
    Write-Host "操作完成！" -ForegroundColor Green
    Read-Host "按Enter键退出..."
    exit 0
} catch {
    Write-Host "错误：执行生成过程失败" -ForegroundColor Red
    Write-Host "错误信息：$_" -ForegroundColor Red
    Read-Host "按Enter键退出..."
    exit 1
}
