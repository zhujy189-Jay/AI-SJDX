#!/usr/bin/env python3
"""
微博热搜数据获取脚本
使用天行数据API获取微博热搜榜单
API文档: https://www.tianapi.com/apiview/183
"""

import json
import urllib.request
from datetime import datetime

API_KEY = "fd4f9931abf01f0565cf7d3262fd7108"
API_URL = f"https://apis.tianapi.com/weibohot/index?key={API_KEY}"


def fetch_weibo_hot_search():
    """获取微博热搜数据"""
    try:
        req = urllib.request.Request(API_URL, headers={
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        })

        with urllib.request.urlopen(req, timeout=30) as response:
            data = json.loads(response.read().decode('utf-8'))

            if data.get('code') == 200:
                return data['result']['list']
            else:
                print(f"API错误: {data.get('msg')}")
                return None

    except Exception as e:
        print(f"获取数据失败: {e}")
        return None


def parse_hotword_num(num_str):
    """解析热度值字符串"""
    if not num_str:
        return 0

    # 移除空格和特殊字符
    num_str = num_str.strip()

    # 处理 "万热度" 格式
    if '万' in num_str:
        try:
            return int(float(num_str.replace('万热度', '').strip()) * 10000)
        except:
            pass

    # 处理纯数字
    try:
        return int(num_str.replace(' ', ''))
    except:
        return 0


def format_hot_search_data(raw_list):
    """格式化热搜数据"""
    formatted_data = []

    for idx, item in enumerate(raw_list, 1):
        formatted_item = {
            'rank': idx,
            'word': item.get('hotword', ''),
            'raw_hot': parse_hotword_num(item.get('hotwordnum', '0')),
            'category': item.get('hottag', '综合'),
            'tag': item.get('hottag', '')
        }
        formatted_data.append(formatted_item)

    return formatted_data


def save_to_json(data, filename=None):
    """保存数据到JSON文件"""
    if not filename:
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        filename = f"weibo_hot_data_{timestamp}.json"

    with open(filename, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

    print(f"数据已保存到: {filename}")
    return filename


def print_hot_search_table(data, top_n=10):
    """打印热搜表格"""
    print(f"\n{'='*80}")
    print(f"微博热搜榜 - 前{top_n}名")
    print(f"{'='*80}")
    print(f"{'排名':<6}{'热度':<12}{'分类':<10}{'话题':<50}")
    print(f"{'-'*80}")

    for item in data[:top_n]:
        rank = item['rank']
        hot = f"{item['raw_hot']:,}"
        category = item['category'][:8] if item['category'] else '综合'
        word = item['word'][:48]

        # 前三名使用特殊标记
        rank_icon = ""
        if rank == 1:
            rank_icon = ""
        elif rank == 2:
            rank_icon = ""
        elif rank == 3:
            rank_icon = ""

        print(f"{rank_icon}{rank:<4}{hot:<12}{category:<10}{word}")

    print(f"{'='*80}\n")


def main():
    """主函数"""
    print("正在获取微博热搜数据...")

    # 获取原始数据
    raw_data = fetch_weibo_hot_search()

    if not raw_data:
        print("获取数据失败，请检查API Key是否有效或网络连接是否正常。")
        return

    print(f"成功获取 {len(raw_data)} 条热搜数据")

    # 格式化数据
    formatted_data = format_hot_search_data(raw_data)

    # 打印表格
    print_hot_search_table(formatted_data, top_n=15)

    # 保存到文件
    save_to_json({
        'fetch_time': datetime.now().isoformat(),
        'total_count': len(formatted_data),
        'data': formatted_data
    })

    # 返回前10条用于进一步分析
    return formatted_data[:10]


if __name__ == "__main__":
    top_10 = main()
