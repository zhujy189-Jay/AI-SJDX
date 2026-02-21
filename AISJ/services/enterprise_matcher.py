import pandas as pd
from difflib import SequenceMatcher
from typing import Optional, List, Dict


class EnterpriseMatcher:
    def __init__(self, excel_path: str):
        self.excel_path = excel_path
        self.df = None
        self._load_data()
    
    def _load_data(self):
        try:
            self.df = pd.read_excel(self.excel_path)
            self.df['根客户名称'] = self.df['根客户名称'].astype(str)
            self.df['根客户标识'] = self.df['根客户标识'].astype(str)
        except Exception as e:
            print(f"加载数据失败: {e}")
            self.df = pd.DataFrame()
    
    def reload_data(self):
        self._load_data()
        return len(self.df) > 0
    
    def search_by_name(self, customer_name: str, threshold: float = 0.6) -> List[Dict]:
        if self.df.empty or not customer_name:
            return []
        
        results = []
        customer_name = customer_name.strip()
        
        exact_matches = self.df[self.df['根客户名称'].str.contains(customer_name, case=False, na=False)]
        
        for _, row in exact_matches.iterrows():
            results.append({
                'customer_id': str(row['根客户标识']),
                'customer_name': row['根客户名称'],
                'responsibility_unit': row.get('责任单位', ''),
                'customer_manager': row.get('客户经理', ''),
                'customer_attribute': row.get('属性', ''),
                'match_type': 'exact',
                'confidence': 1.0
            })
        
        if not results:
            for _, row in self.df.iterrows():
                db_name = row['根客户名称']
                similarity = SequenceMatcher(None, customer_name, db_name).ratio()
                
                if similarity >= threshold:
                    results.append({
                        'customer_id': str(row['根客户标识']),
                        'customer_name': db_name,
                        'responsibility_unit': row.get('责任单位', ''),
                        'customer_manager': row.get('客户经理', ''),
                        'customer_attribute': row.get('属性', ''),
                        'match_type': 'fuzzy',
                        'confidence': round(similarity, 2)
                    })
        
        results.sort(key=lambda x: x['confidence'], reverse=True)
        return results[:10]
    
    def get_by_id(self, customer_id: str) -> Optional[Dict]:
        if self.df.empty:
            return None
        
        matches = self.df[self.df['根客户标识'].astype(str) == str(customer_id)]
        
        if matches.empty:
            return None
        
        row = matches.iloc[0]
        return {
            'customer_id': str(row['根客户标识']),
            'customer_name': row['根客户名称'],
            'responsibility_unit': row.get('责任单位', ''),
            'customer_manager': row.get('客户经理', ''),
            'customer_attribute': row.get('属性', '')
        }
    
    def get_all_customer_names(self) -> List[str]:
        if self.df.empty:
            return []
        return self.df['根客户名称'].tolist()
    
    def get_statistics(self) -> Dict:
        if self.df.empty:
            return {'total': 0}
        
        stats = {
            'total': len(self.df),
            'units': self.df['责任单位'].nunique() if '责任单位' in self.df.columns else 0,
            'managers': self.df['客户经理'].nunique() if '客户经理' in self.df.columns else 0
        }
        return stats
