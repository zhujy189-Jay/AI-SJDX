#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
一图读懂自动化生成脚本
使用Minimax API生成信息图表
"""

import requests
import json
import time
import os
from datetime import datetime

class InfographicGenerator:
    def __init__(self):
        """初始化生成器"""
        self.api_key = "sk-cp-fZrx-i87EBSxe6YZxALQj7VBluRYCG5dY7zWPKP18ex7J1dXfeYOqwJIofXgUqeOnY34aFOBLwXs3MIKCAWfZQ_xGB92RbV52GxqLaAWw6Y6GfZzVinNcto"  # 请替换为实际的API密钥
        self.api_url = "https://api.minimax.chat/v1/text2image"
        self.output_dir = "d:\\Trea Proj\\Publish"
        
    def generate_prompt(self, theme, core_info, audience, highlights, style):
        """
        根据用户输入生成优化的Minimax提示词
        
        Args:
            theme: 主题
            core_info: 核心信息
            audience: 目标受众
            highlights: 重点信息
            style: 风格偏好
            
        Returns:
            优化后的提示词字符串
        """
        # 分析内容类型，确定图表类型
        content_type = "信息图表"
        if "流程" in core_info or "步骤" in core_info:
            content_type = "流程图"
        elif "数据" in core_info or "统计" in core_info:
            content_type = "数据图表"
        elif "概念" in core_info or "解析" in core_info:
            content_type = "概念图"
        elif "政策" in core_info or "规则" in core_info:
            content_type = "政策解读图"
        
        # 生成详细的提示词
        prompt = f"创建一个高质量的'{theme}'{content_type}，采用'一图读懂'的设计风格。\n"
        prompt += f"核心内容必须包含：{core_info}。\n"
        prompt += f"目标受众是{audience}，设计时要考虑他们的知识水平和阅读习惯。\n"
        prompt += f"重点突出：{highlights}，确保这些信息在视觉上最为醒目。\n"
        prompt += f"整体风格：{style}，要求专业、现代、简洁明了。\n"
        
        # 设计要素
        prompt += "设计要求：\n"
        prompt += "1. 布局：合理的信息层次，主标题突出，内容分区明确，使用适当的留白。\n"
        prompt += "2. 色彩：协调的色彩方案，主色调明确，辅助色搭配合理，确保可读性。\n"
        prompt += "3. 字体：清晰易读的字体，标题使用粗体，正文使用常规字体，字号层次分明。\n"
        prompt += "4. 图标：使用与内容相关的简洁图标，增强视觉表达力。\n"
        prompt += "5. 图表：根据内容选择合适的图表类型（如柱状图、折线图、流程图等）。\n"
        prompt += "6. 信息密度：信息丰富但不过载，确保读者能在30秒内理解核心内容。\n"
        prompt += "7. 整体效果：专业、美观、信息传递高效，适合在网页和移动端查看。\n"
        
        return prompt
    
    def call_minimax_api(self, prompt, aspect_ratio="16:9"):
        """
        调用Minimax API生成图像
        
        Args:
            prompt: 提示词
            aspect_ratio: 宽高比，默认为16:9
            
        Returns:
            生成的图像URL
        """
        headers = {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {self.api_key}"
        }
        
        payload = {
            "prompt": prompt,
            "size": aspect_ratio,
            "model": "image-01",
            "quality": "high"
        }
        
        try:
            response = requests.post(self.api_url, headers=headers, json=payload, timeout=30)
            response.raise_for_status()
            
            result = response.json()
            if "data" in result and "image_url" in result["data"]:
                return result["data"]["image_url"]
            else:
                raise Exception("API返回格式错误")
                
        except requests.exceptions.RequestException as e:
            print(f"API调用失败: {e}")
            raise
    
    def generate_html(self, theme, image_url, core_info, audience, highlights):
        """
        生成包含图像的HTML文件
        
        Args:
            theme: 主题
            image_url: 生成的图像URL
            core_info: 核心信息
            audience: 目标受众
            highlights: 重点信息
            
        Returns:
            生成的HTML文件路径
        """
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"{theme}_一图读懂_{timestamp}.html"
        filepath = os.path.join(self.output_dir, filename)
        
        html_content = """
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>""" + theme + """ - 一图读懂</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            background-color: #f5f5f5;
        }

        .container {
            max-width: 1200px;
            margin: 0 auto;
            padding: 20px;
        }

        header {
            background-color: #4a90e2;
            color: white;
            padding: 30px;
            text-align: center;
            margin-bottom: 30px;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }

        h1 {
            font-size: 2.5em;
            margin-bottom: 10px;
        }

        .meta-info {
            font-size: 1.1em;
            opacity: 0.9;
        }

        .content {
            background-color: white;
            padding: 30px;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            margin-bottom: 30px;
        }

        .infographic {
            text-align: center;
            margin: 30px 0;
        }

        .infographic img {
            max-width: 100%;
            height: auto;
            border-radius: 8px;
            box-shadow: 0 4px 8px rgba(0,0,0,0.1);
        }

        .info-section {
            margin-top: 30px;
        }

        h2 {
            color: #4a90e2;
            margin-bottom: 15px;
            font-size: 1.5em;
        }

        ul {
            list-style-type: none;
            margin-left: 20px;
        }

        li {
            margin-bottom: 10px;
            position: relative;
        }

        li:before {
            content: "•";
            color: #4a90e2;
            font-weight: bold;
            position: absolute;
            left: -20px;
        }

        footer {
            text-align: center;
            padding: 20px;
            color: #666;
            font-size: 0.9em;
        }

        @media (max-width: 768px) {
            .container {
                padding: 10px;
            }

            header {
                padding: 20px;
            }

            h1 {
                font-size: 2em;
            }

            .content {
                padding: 20px;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <header>
            <h1>""" + theme + """</h1>
            <div class="meta-info">
                <p>生成时间：""" + datetime.now().strftime('%Y年%m月%d日 %H:%M:%S') + """</p>
            </div>
        </header>

        <div class="content">
            <div class="infographic">
                <img src="""" + image_url + """" alt=""" + theme + """一图读懂">
            </div>

            <div class="info-section">
                <h2>核心信息</h2>
                <p>""" + core_info + """</p>
            </div>

            <div class="info-section">
                <h2>目标受众</h2>
                <p>""" + audience + """</p>
            </div>

            <div class="info-section">
                <h2>重点信息</h2>
                <p>""" + highlights + """</p>
            </div>
        </div>

        <footer>
            <p>本页面由一图读懂生成器自动生成</p>
        </footer>
    </div>
</body>
</html>
        """
        
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(html_content)
        
        return filepath
    
    def generate_infographic(self, theme, core_info, audience, highlights, style):
        """
        完整的生成流程
        
        Args:
            theme: 主题
            core_info: 核心信息
            audience: 目标受众
            highlights: 重点信息
            style: 风格偏好
            
        Returns:
            生成的HTML文件路径
        """
        print(f"开始生成关于'{theme}'的一图读懂...")
        
        # 1. 生成提示词
        prompt = self.generate_prompt(theme, core_info, audience, highlights, style)
        print(f"生成提示词: {prompt[:100]}...")
        
        # 2. 调用API生成图像
        print("调用Minimax API生成图像...")
        image_url = self.call_minimax_api(prompt)
        print(f"生成的图像URL: {image_url}")
        
        # 3. 生成HTML文件
        print("生成HTML文件...")
        html_file = self.generate_html(theme, image_url, core_info, audience, highlights)
        print(f"生成完成！文件保存为: {html_file}")
        
        return html_file

if __name__ == "__main__":
    # 示例用法
    generator = InfographicGenerator()
    
    # 示例参数
    theme = "劳动竞赛标化产数认定规则"
    core_info = "认定标准、计算方法和风险管控要求"
    audience = "一线生产人员"
    highlights = "关键指标和操作流程"
    style = "简洁明了、蓝色调"
    
    try:
        result_file = generator.generate_infographic(theme, core_info, audience, highlights, style)
        print(f"\n生成成功！您可以打开以下文件查看结果：")
        print(result_file)
    except Exception as e:
        print(f"生成失败: {e}")
        print("请检查API密钥是否正确，以及网络连接是否正常。")
