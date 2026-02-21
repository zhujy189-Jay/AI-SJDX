import os
import re
import requests
from bs4 import BeautifulSoup
from dotenv import load_dotenv
from zhipuai import ZhipuAI

load_dotenv()


class AIAnalyzer:
    def __init__(self):
        api_key = os.getenv('ZHIPU_API_KEY')
        if api_key and api_key != 'your_zhipu_api_key_here':
            self.client = ZhipuAI(api_key=api_key)
            self.model = os.getenv('ZHIPU_MODEL', 'glm-4')
        else:
            self.client = None
            self.model = None
    
    def analyze_email(self, email_content: str) -> dict:
        prompt = f"""请分析以下邮件内容，提取客户相关信息。

邮件内容：
{email_content}

请以JSON格式返回以下信息：
{{
    "customer_name": "客户企业名称（如果有多个客户，只返回最主要的那个）",
    "contact_person": "联系人姓名",
    "contact_phone": "联系电话",
    "business_need": "业务需求简述",
    "urgency": "紧急程度（高/中/低）"
}}

只返回JSON，不要其他说明文字。如果无法提取某项信息，该字段返回null。"""
        
        return self._call_ai(prompt)
    
    def analyze_article(self, article_content: str, article_url: str = "") -> dict:
        prompt = f"""请分析以下公众号文章内容，提取客户企业相关信息。

文章链接：{article_url}

文章内容：
{article_content[:8000]}

请以JSON格式返回以下信息：
{{
    "customer_name": "文中提到的客户企业名称（如果有多个企业，只返回最主要的那个）",
    "business_context": "业务背景或新闻摘要",
    "potential_needs": "潜在业务需求分析",
    "key_persons": "文中提到的关键人物"
}}

只返回JSON，不要其他说明文字。如果无法提取某项信息，该字段返回null。"""
        
        return self._call_ai(prompt)
    
    def match_official_name(self, input_name: str, candidate_names: list) -> dict:
        candidates_str = "\n".join([f"- {name}" for name in candidate_names[:50]])
        
        prompt = f"""请帮我在以下候选企业名称中，找到与"{input_name}"最匹配的正式官方名称。

输入的企业名称：{input_name}

候选企业名称列表：
{candidates_str}

请以JSON格式返回：
{{
    "matched_name": "最匹配的官方名称（如果找不到匹配的，返回null）",
    "confidence": "匹配置信度（高/中/低）",
    "reason": "匹配理由简述"
}}

只返回JSON，不要其他说明文字。"""
        
        return self._call_ai(prompt)
    
    def _call_ai(self, prompt: str) -> dict:
        import json
        
        if not self.client:
            return {"error": "AI服务未配置，请设置ZHIPU_API_KEY"}
        
        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[{"role": "user", "content": prompt}],
                temperature=0.1
            )
            
            content = response.choices[0].message.content.strip()
            
            json_match = re.search(r'\{[\s\S]*\}', content)
            if json_match:
                return json.loads(json_match.group())
            else:
                return {"error": "无法解析AI返回结果", "raw": content}
                
        except Exception as e:
            return {"error": str(e)}
    
    def fetch_article_content(self, url: str) -> str:
        try:
            headers = {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
            response = requests.get(url, headers=headers, timeout=15)
            response.encoding = response.apparent_encoding
            
            soup = BeautifulSoup(response.text, 'lxml')
            
            for script in soup(["script", "style", "nav", "footer", "header"]):
                script.decompose()
            
            article = soup.find('article') or soup.find('div', class_=re.compile(r'(content|article|post)', re.I))
            
            if article:
                return article.get_text(separator='\n', strip=True)
            else:
                return soup.get_text(separator='\n', strip=True)
                
        except Exception as e:
            return f"获取文章失败: {str(e)}"


ai_analyzer = AIAnalyzer()
