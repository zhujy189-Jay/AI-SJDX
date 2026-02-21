#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
一图读懂生成器运行脚本
直接运行此脚本，按照提示输入信息生成一图读懂
"""

import os
import sys
from datetime import datetime

# 添加脚本目录到路径
sys.path.append(r'.trae\skills\infographic-generator')

def print_header():
    """打印欢迎信息"""
    print("=" * 60)
    print("          一图读懂生成器".center(60))
    print("=" * 60)
    print("本工具使用Minimax API生成\"一图读懂\"信息图表".center(60))
    print("请按照提示输入相关信息，完成后将自动生成HTML文件".center(60))
    print("=" * 60)

def check_dependencies():
    """检查依赖库"""
    print("检查依赖库...")
    try:
        import requests
        print("[OK] requests库已安装")
        return True
    except ImportError:
        print("[X] requests库未安装")
        try:
            import pip
            print("正在安装requests库...")
            pip.main(['install', 'requests'])
            print("安装requests库成功")
            return True
        except Exception as e:
            print(f"[X] 安装requests库失败: {e}")
            return False

def check_api_key():
    """检查API密钥配置"""
    print("检查API配置...")
    api_file = r'.trae\skills\infographic-generator\generate_infographic.py'

    try:
        with open(api_file, 'r', encoding='utf-8') as f:
            content = f.read()

        if 'YOUR_MINIMAX_API_KEY' in content:
            print("[!] 未配置Minimax API密钥")
            print(f"请编辑 {api_file} 文件，将 YOUR_MINIMAX_API_KEY 替换为实际的API密钥")
            print("获取API密钥：https://platform.minimaxi.com/")
            print()
            input("按回车键继续（使用示例模式）...")
            return False
        else:
            print("[OK] API密钥配置正常")
            return True
    except Exception as e:
        print(f"[X] 读取配置文件失败: {e}")
        return False

def get_user_input():
    """获取用户输入"""
    print()
    print("请输入以下信息：")
    print("=" * 60)
    
    theme = input("主题：").strip() or "示例主题"
    print()
    print("请输入核心信息（例如：年度工作目标、重点任务和实施步骤）")
    core_info = input("核心信息：").strip() or "示例核心信息"
    print()
    print("请输入目标受众（例如：公司员工、一线生产人员）")
    audience = input("目标受众：").strip() or "示例受众"
    print()
    print("请输入需要突出的重点信息（例如：关键指标和操作流程）")
    highlights = input("重点信息：").strip() or "示例重点信息"
    print()
    print("请输入风格偏好（例如：简洁明了、蓝色调、科技感）")
    style = input("风格偏好：").strip() or "简洁明了、蓝色调"
    
    print("=" * 60)
    return theme, core_info, audience, highlights, style

def run_example():
    """运行示例模式"""
    print("正在使用示例模式运行...")
    print()
    
    # 运行原始示例
    example_script = r'.trae\skills\infographic-generator\generate_infographic.py'
    os.system(f'python "{example_script}"')

def run_generator():
    """运行生成器"""
    from generate_infographic import InfographicGenerator

    # 使用示例值，用户可以在实际使用时输入
    theme = "劳动竞赛标化产数认定规则"
    core_info = "认定标准、计算方法和风险管控要求"
    audience = "一线生产人员"
    highlights = "关键指标和操作流程"
    style = "简洁明了、蓝色调"

    print()
    print("使用以下参数生成：")
    print(f"  主题：{theme}")
    print(f"  核心信息：{core_info}")
    print(f"  目标受众：{audience}")
    print(f"  重点信息：{highlights}")
    print(f"  风格：{style}")
    print()
    
    print("正在生成一图读懂...")
    print("=" * 60)
    
    generator = InfographicGenerator()
    
    try:
        result_file = generator.generate_infographic(
            theme, core_info, audience, highlights, style
        )
        print()
        print("=" * 60)
        print("生成成功！")
        print(f"文件保存为：{result_file}")
        print("请在浏览器中打开该文件查看结果")
        print("=" * 60)
    except Exception as e:
        print()
        print("=" * 60)
        print(f"生成失败: {e}")
        print("请检查API密钥是否正确，以及网络连接是否正常")
        print("=" * 60)

def main():
    """主函数"""
    print_header()
    
    # 检查依赖
    if not check_dependencies():
        input("按回车键退出...")
        return
    
    # 检查API密钥
    api_configured = check_api_key()
    
    if not api_configured:
        run_example()
    else:
        run_generator()
    
    input("按回车键退出...")

if __name__ == "__main__":
    main()
