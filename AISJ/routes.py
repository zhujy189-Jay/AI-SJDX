import os
from flask import Blueprint, request, jsonify
from services.ai_service import ai_analyzer
from services.enterprise_matcher import EnterpriseMatcher
from services.dispatch_service import dispatch_service

api = Blueprint('api', __name__)

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ENTERPRISE_FILE = os.path.join(BASE_DIR, '企业归属v2601.xlsx')

enterprise_matcher = EnterpriseMatcher(ENTERPRISE_FILE)


@api.route('/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'ok', 'message': '服务运行正常'})


@api.route('/enterprise/search', methods=['POST'])
def search_enterprise():
    data = request.get_json()
    customer_name = data.get('customer_name', '')
    
    if not customer_name:
        return jsonify({'error': '请提供客户名称'}), 400
    
    results = enterprise_matcher.search_by_name(customer_name)
    
    return jsonify({
        'query': customer_name,
        'count': len(results),
        'results': results
    })


@api.route('/enterprise/reload', methods=['POST'])
def reload_enterprise():
    success = enterprise_matcher.reload_data()
    if success:
        stats = enterprise_matcher.get_statistics()
        return jsonify({'message': '数据重载成功', 'statistics': stats})
    else:
        return jsonify({'error': '数据重载失败'}), 500


@api.route('/enterprise/statistics', methods=['GET'])
def enterprise_statistics():
    stats = enterprise_matcher.get_statistics()
    return jsonify(stats)


@api.route('/analyze/email', methods=['POST'])
def analyze_email():
    data = request.get_json()
    email_content = data.get('content', '')
    
    if not email_content:
        return jsonify({'error': '请提供邮件内容'}), 400
    
    result = ai_analyzer.analyze_email(email_content)
    
    if 'error' in result:
        return jsonify(result), 500
    
    customer_name = result.get('customer_name')
    if customer_name:
        matches = enterprise_matcher.search_by_name(customer_name)
        result['enterprise_matches'] = matches
    
    return jsonify(result)


@api.route('/analyze/article', methods=['POST'])
def analyze_article():
    data = request.get_json()
    article_url = data.get('url', '')
    article_content = data.get('content', '')
    
    if not article_url and not article_content:
        return jsonify({'error': '请提供文章链接或内容'}), 400
    
    if article_url and not article_content:
        article_content = ai_analyzer.fetch_article_content(article_url)
        if article_content.startswith('获取文章失败'):
            return jsonify({'error': article_content}), 500
    
    result = ai_analyzer.analyze_article(article_content, article_url)
    
    if 'error' in result:
        return jsonify(result), 500
    
    customer_name = result.get('customer_name')
    if customer_name:
        matches = enterprise_matcher.search_by_name(customer_name)
        result['enterprise_matches'] = matches
    
    return jsonify(result)


@api.route('/analyze/leader-instruction', methods=['POST'])
def analyze_leader_instruction():
    data = request.get_json()
    enterprise_name = data.get('enterprise_name', '')
    
    if not enterprise_name:
        return jsonify({'error': '请提供企业名称'}), 400
    
    all_names = enterprise_matcher.get_all_customer_names()
    
    result = ai_analyzer.match_official_name(enterprise_name, all_names)
    
    if 'error' in result:
        return jsonify(result), 500
    
    matched_name = result.get('matched_name')
    if matched_name:
        matches = enterprise_matcher.search_by_name(matched_name)
        result['enterprise_matches'] = matches
    else:
        fuzzy_matches = enterprise_matcher.search_by_name(enterprise_name)
        result['enterprise_matches'] = fuzzy_matches
    
    return jsonify(result)


@api.route('/dispatch/create', methods=['POST'])
def create_dispatch():
    data = request.get_json()
    
    required_fields = ['customer_name', 'dispatch_reason']
    for field in required_fields:
        if not data.get(field):
            return jsonify({'error': f'缺少必填字段: {field}'}), 400
    
    dispatch = dispatch_service.create_dispatch(data)
    
    return jsonify({
        'message': '派单创建成功',
        'dispatch': dispatch
    })


@api.route('/dispatch/list', methods=['GET'])
def list_dispatches():
    dispatches = dispatch_service.get_all_dispatches()
    return jsonify({
        'count': len(dispatches),
        'dispatches': dispatches
    })


@api.route('/dispatch/today', methods=['GET'])
def today_dispatches():
    dispatches = dispatch_service.get_today_dispatches()
    return jsonify({
        'count': len(dispatches),
        'dispatches': dispatches
    })


@api.route('/dispatch/<dispatch_id>', methods=['GET'])
def get_dispatch(dispatch_id):
    dispatch = dispatch_service.get_dispatch_by_id(dispatch_id)
    if dispatch:
        return jsonify(dispatch)
    else:
        return jsonify({'error': '派单不存在'}), 404


@api.route('/dispatch/<dispatch_id>/feedback', methods=['PUT'])
def update_feedback(dispatch_id):
    data = request.get_json()
    feedback = data.get('feedback', '')
    
    if not feedback:
        return jsonify({'error': '请提供反馈内容'}), 400
    
    success = dispatch_service.update_feedback(dispatch_id, feedback)
    
    if success:
        return jsonify({'message': '反馈更新成功'})
    else:
        return jsonify({'error': '更新失败，派单不存在'}), 404


@api.route('/dispatch/statistics', methods=['GET'])
def dispatch_statistics():
    stats = dispatch_service.get_statistics()
    return jsonify(stats)
