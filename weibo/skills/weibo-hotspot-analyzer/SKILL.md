---
name: weibo-hotspot-analyzer
description: "Analyze Weibo hot search trends and generate product innovation ideas. Use when the user wants to analyze Weibo trending topics, hot search rankings, or generate product concepts from social media trends. Triggers on requests about: Weibo热搜分析, 微博热点挖掘, 热搜产品创意, 趋势分析报告, social media trend analysis, or product ideation from hot topics."
---

# Weibo Hot Search Trend Analyzer & Product Innovation Generator

## Overview

This skill automatically analyzes Weibo (微博) hot search trends and transforms them into actionable product innovation ideas. It provides a comprehensive analysis pipeline that:

1. Fetches real-time Weibo hot search rankings via API
2. Researches background information for each trending topic
3. Analyzes trends for product innovation potential using an 80% interestingness + 20% usefulness scoring model
4. Generates a beautifully designed HTML report with trend context and product recommendations

## Workflow

### Phase 1: Data Collection

#### Step 1: Fetch Weibo Hot Search Data

Use the TianAPI to fetch current hot search rankings:

```bash
curl -s "https://apis.tianapi.com/weibohot/index?key=fd4f9931abf01f0565cf7d3262fd7108" | python -m json.tool
```

Or use WebFetch to get the data:
```
WebFetch: https://apis.tianapi.com/weibohot/index?key=fd4f9931abf01f0565cf7d3262fd7108
```

The API response structure:
```json
{
  "code": 200,
  "msg": "success",
  "result": {
    "list": [
      {
        "hotword": "热搜关键词",
        "hotwordnum": " 965496",
        "hottag": "标签"
      }
    ]
  }
}
```

Extract the following fields for each hot search item:
- `hotword`: The hot search keyword/topic
- `hotwordnum`: Hotness value (numeric string, may contain spaces or "万热度")
- `hottag`: Category/Tag (e.g., 综艺, 剧集, may be empty)
- `rank`: Ranking position (derived from list index, starting from 1)

**Note:** Clean the `hotwordnum` field by stripping whitespace and parsing numeric values before using.

**Alternative Method - Python Script:**

You can also use the provided Python script to fetch and format the data:

```bash
python skills/weibo-hotspot-analyzer/fetch_weibo_data.py
```

This script will:
1. Fetch hot search data from TianAPI
2. Parse and format the hotwordnum values
3. Save to a JSON file with timestamp
4. Display a formatted table of top 15 topics

#### Step 2: Gather Background Information

For each trending topic (top 10-15 recommended), use WebSearch to find:
- News articles explaining the event
- Social media discussions
- Related background context
- Key stakeholders involved

Search query format: `"{topic}" 微博热搜 新闻 事件`

### Phase 2: Analysis & Scoring

#### Scoring Criteria

For each hot topic, analyze and score product innovation potential:

**Interestingness (80 points max)**
- Novelty: How unique/original is this trend? (0-25)
- Viral Potential: Likelihood of widespread sharing (0-25)
- Emotional Resonance: Does it connect with users emotionally? (0-15)
- Cultural Relevance: Timeliness and cultural significance (0-15)

**Usefulness (20 points max)**
- Market Demand: Clear user need identifiable (0-10)
- Feasibility: Technical and business viability (0-10)

**Total Score: 100 points**
- 80-100: Excellent (★★★★★) - High potential product ideas
- 60-79: Good (★★★★) - Worth exploring
- Below 60: Average (★★★ or lower) - Limited potential

#### Product Innovation Framework

For each high-scoring trend (>60 points), generate:

1. **Product Name**: Catchy, memorable name
2. **Core Features**: 3-5 key functionalities
3. **Target Users**: Specific user persona description
4. **Value Proposition**: Why users would love this
5. **Implementation Ideas**: MVP suggestions

### Phase 3: Report Generation

#### HTML Report Structure

Generate a responsive HTML file with the following sections:

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>微博热搜产品创意分析报告</title>
    <style>
        /* Modern, clean design with visual hierarchy */
        :root {
            --excellent: #10b981;  /* Green for 80+ */
            --good: #3b82f6;       /* Blue for 60-79 */
            --average: #f59e0b;    /* Orange for <60 */
            --bg-dark: #0f172a;
            --card-bg: #1e293b;
            --text-primary: #f1f5f9;
            --text-secondary: #94a3b8;
            --accent: #8b5cf6;
        }

        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', sans-serif;
            background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
            color: var(--text-primary);
            margin: 0;
            padding: 20px;
        }

        .header {
            text-align: center;
            padding: 40px 20px;
            background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
            border-radius: 20px;
            margin-bottom: 30px;
        }

        .header h1 {
            font-size: 2.5em;
            margin: 0;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
        }

        .header .timestamp {
            opacity: 0.9;
            margin-top: 10px;
        }

        .stats-bar {
            display: flex;
            justify-content: center;
            gap: 30px;
            margin: 20px 0;
            flex-wrap: wrap;
        }

        .stat-item {
            background: rgba(255,255,255,0.1);
            padding: 15px 25px;
            border-radius: 12px;
            backdrop-filter: blur(10px);
        }

        .hot-card {
            background: var(--card-bg);
            border-radius: 16px;
            padding: 25px;
            margin-bottom: 20px;
            border-left: 5px solid var(--average);
            transition: transform 0.2s, box-shadow 0.2s;
        }

        .hot-card.excellent { border-left-color: var(--excellent); }
        .hot-card.good { border-left-color: var(--good); }
        .hot-card.average { border-left-color: var(--average); }

        .hot-card:hover {
            transform: translateY(-3px);
            box-shadow: 0 10px 40px rgba(0,0,0,0.3);
        }

        .rank-badge {
            display: inline-block;
            width: 36px;
            height: 36px;
            line-height: 36px;
            text-align: center;
            border-radius: 50%;
            font-weight: bold;
            margin-right: 12px;
        }

        .rank-1 { background: linear-gradient(135deg, #fbbf24, #f59e0b); }
        .rank-2 { background: linear-gradient(135deg, #9ca3af, #6b7280); }
        .rank-3 { background: linear-gradient(135deg, #f87171, #dc2626); }
        .rank-other { background: linear-gradient(135deg, #6366f1, #8b5cf6); }

        .score-badge {
            float: right;
            padding: 8px 16px;
            border-radius: 20px;
            font-weight: bold;
            font-size: 1.1em;
        }

        .score-excellent { background: rgba(16, 185, 129, 0.2); color: #10b981; }
        .score-good { background: rgba(59, 130, 246, 0.2); color: #3b82f6; }
        .score-average { background: rgba(245, 158, 11, 0.2); color: #f59e0b; }

        .topic-title {
            font-size: 1.4em;
            font-weight: 600;
            margin: 10px 0;
            color: var(--text-primary);
        }

        .hot-value {
            color: var(--text-secondary);
            font-size: 0.9em;
            margin-bottom: 15px;
        }

        .section {
            margin: 20px 0;
            padding: 15px;
            background: rgba(0,0,0,0.2);
            border-radius: 12px;
        }

        .section-title {
            font-size: 1.1em;
            font-weight: 600;
            color: var(--accent);
            margin-bottom: 10px;
            display: flex;
            align-items: center;
            gap: 8px;
        }

        .timeline {
            position: relative;
            padding-left: 20px;
            border-left: 2px solid var(--accent);
        }

        .timeline-item {
            margin: 10px 0;
            position: relative;
        }

        .timeline-item::before {
            content: '';
            position: absolute;
            left: -26px;
            top: 5px;
            width: 10px;
            height: 10px;
            background: var(--accent);
            border-radius: 50%;
        }

        .product-card {
            background: linear-gradient(135deg, rgba(139, 92, 246, 0.1), rgba(99, 102, 241, 0.1));
            border: 1px solid rgba(139, 92, 246, 0.3);
            border-radius: 12px;
            padding: 20px;
            margin-top: 15px;
        }

        .product-name {
            font-size: 1.3em;
            font-weight: 700;
            color: #a78bfa;
            margin-bottom: 10px;
        }

        .feature-list {
            list-style: none;
            padding: 0;
        }

        .feature-list li {
            padding: 5px 0;
            padding-left: 20px;
            position: relative;
        }

        .feature-list li::before {
            content: '✦';
            position: absolute;
            left: 0;
            color: var(--accent);
        }

        .target-user {
            background: rgba(59, 130, 246, 0.1);
            border-left: 3px solid #3b82f6;
            padding: 12px 15px;
            border-radius: 0 8px 8px 0;
            margin: 10px 0;
        }

        .score-breakdown {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
            gap: 10px;
            margin: 15px 0;
        }

        .score-item {
            background: rgba(255,255,255,0.05);
            padding: 10px;
            border-radius: 8px;
            text-align: center;
        }

        .score-label {
            font-size: 0.8em;
            color: var(--text-secondary);
        }

        .score-value {
            font-size: 1.3em;
            font-weight: bold;
            color: var(--text-primary);
        }

        .excellent-section {
            background: linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(5, 150, 105, 0.1));
            border: 1px solid rgba(16, 185, 129, 0.3);
            border-radius: 16px;
            padding: 20px;
            margin-bottom: 30px;
        }

        .excellent-section h2 {
            color: #10b981;
            margin-top: 0;
        }

        @media (max-width: 768px) {
            .header h1 { font-size: 1.8em; }
            .hot-card { padding: 15px; }
            .topic-title { font-size: 1.2em; }
        }
    </style>
</head>
<body>
    <!-- Content will be generated dynamically -->
</body>
</html>
```

### Execution Steps

1. **Fetch Data**: Get current Weibo hot search rankings
2. **Research**: For each topic, perform web search to gather context
3. **Analyze**: Score each topic and generate product ideas
4. **Generate HTML**: Create the report with all findings
5. **Save**: Output to `weibo_hotspot_analysis_[timestamp].html`

## Example Analysis Format

### Hot Topic: "Example Topic"

**Basic Info:**
- Rank: #1
- Hotness: 5,234,567
- Category: Entertainment

**Event Timeline:**
- 09:00 - Initial post goes viral
- 10:30 - Celebrity responds
- 12:00 - Media outlets pick up the story
- 14:00 - Discussion peaks

**Product Innovation:**

**Product Name**: ViralMoment Tracker

**Core Features:**
- Real-time trending topic alerts
- Sentiment analysis dashboard
- Influential user identification
- Predictive trend forecasting

**Target Users**:
Social media managers and content creators aged 25-35 who need to stay ahead of trends for their brand or personal accounts.

**Score Breakdown:**
- Novelty: 22/25
- Viral Potential: 24/25
- Emotional Resonance: 14/15
- Cultural Relevance: 13/15
- Market Demand: 9/10
- Feasibility: 8/10
- **Total: 90/100 (Excellent)**

## Error Handling

### API Failures
- If TianAPI is unavailable or rate limited, try WebFetch on weibo.com/hot/search
- Fallback to alternative hot search aggregators
- API key error: Check if the key `fd4f9931abf01f0565cf7d3262fd7108` is valid and has remaining quota

### Search Limitations
- If web search returns insufficient results, use knowledge cutoff
- Mark confidence level in report (High/Medium/Low)

### Rate Limiting
- Space out API calls with delays
- Prioritize top 10 topics if rate limited

## Best Practices

1. **Quality over Quantity**: Focus on deeply analyzing 10-15 top trends rather than superficially covering all 50
2. **Diverse Categories**: Ensure representation across categories (entertainment, social, tech, sports)
3. **Freshness**: Always use the most current data available
4. **Actionable Insights**: Product ideas should be implementable, not just theoretical
5. **Visual Hierarchy**: Use the color coding system to highlight top opportunities

## Output Location

Save the generated HTML report to:
`./weibo_hotspot_analysis_[YYYYMMDD_HHMMSS].html`

Open the file in a browser to view the interactive report.
